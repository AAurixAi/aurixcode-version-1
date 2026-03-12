# Speed Optimization Plan - Low Latency Voice AI

## Goal: < 1 Second Response Time (Like Vapi)

## Current Latency Breakdown

| Step | Current Time | Target Time |
|------|-------------|-------------|
| Speech Recognition | 1-2s | 0.5s |
| LLM Response | 2-4s | 0.3s (streaming) |
| TTS Generation | 1-2s | 0.2s |
| Network | 0.5s | 0.1s |
| **Total** | **4-8s** ❌ | **< 1s** ✅ |

## Optimization Strategies

### 1. LLM Streaming (Biggest Impact)

**Current:** Wait for full response
```
User speaks → Wait 3s → Get full response → Speak
```

**Optimized:** Stream word-by-word
```
User speaks → Get first word in 0.3s → Start speaking immediately
```

**Implementation:**
- Use OpenRouter streaming API
- Start TTS as soon as first sentence is complete
- User hears response while LLM is still generating

**Latency Reduction:** 2-3 seconds → 0.3 seconds

### 2. Faster TTS (Local Processing)

**Current:** gTTS calls Google API (slow)
- Network round trip: 500ms
- Processing: 500ms
- Total: 1-2 seconds

**Optimized:** Use pyttsx3 (local, instant)
- No network calls
- Instant generation
- Total: 100-200ms

**Trade-off:**
- Quality: Slightly more robotic
- Speed: 10x faster ✅

**Latency Reduction:** 1-2 seconds → 0.2 seconds

### 3. WebSocket Communication

**Current:** HTTP requests (slow)
- Each request: 100-200ms overhead
- Multiple round trips

**Optimized:** WebSocket (real-time)
- Persistent connection
- No overhead
- Bidirectional streaming

**Latency Reduction:** 500ms → 50ms

### 4. Parallel Processing

**Current:** Sequential
```
Speech → LLM → TTS → Play
```

**Optimized:** Parallel
```
Speech → LLM (streaming) ┐
                         ├→ TTS → Play (as chunks arrive)
                         └→ Continue generating
```

**Latency Reduction:** 1-2 seconds saved

### 5. Voice Activity Detection (VAD)

**Current:** Wait for user to stop speaking
**Optimized:** Detect end of speech instantly

**Latency Reduction:** 500ms

## Implementation Plan

### Phase 1: Quick Wins (30 minutes)

1. **Switch to pyttsx3 for TTS**
   - Install: `pip install pyttsx3`
   - Update TTS server
   - 10x faster generation

2. **Enable LLM Streaming**
   - Use OpenRouter streaming
   - Start speaking immediately
   - 3x faster response

**Expected Result:** 4-8s → 1-2s ✅

### Phase 2: WebSocket (1 hour)

1. **Implement WebSocket endpoint**
   - Real-time bidirectional communication
   - No HTTP overhead

2. **Update frontend**
   - WebSocket client
   - Stream audio chunks

**Expected Result:** 1-2s → 0.5-1s ✅

### Phase 3: Advanced (2 hours)

1. **Voice Activity Detection**
   - Detect speech end instantly
   - Start processing immediately

2. **Audio Streaming**
   - Stream audio chunks
   - Play while generating

**Expected Result:** 0.5-1s → < 0.5s ✅

## Vapi-Style Architecture

```
┌─────────────┐
│   Browser   │
│  (User)     │
└──────┬──────┘
       │ WebSocket (real-time)
       │
┌──────▼──────────────────────────┐
│   Voice AI Server               │
│                                  │
│  ┌─────────────────────────┐   │
│  │ 1. Speech Recognition   │   │
│  │    (Web Speech API)     │   │
│  │    Latency: 0.5s        │   │
│  └────────┬────────────────┘   │
│           │                     │
│  ┌────────▼────────────────┐   │
│  │ 2. LLM (Streaming)      │   │
│  │    (OpenRouter)         │   │
│  │    First token: 0.3s    │   │
│  └────────┬────────────────┘   │
│           │ (stream)            │
│  ┌────────▼────────────────┐   │
│  │ 3. TTS (Local)          │   │
│  │    (pyttsx3)            │   │
│  │    Latency: 0.2s        │   │
│  └────────┬────────────────┘   │
│           │                     │
└───────────┼─────────────────────┘
            │
     ┌──────▼──────┐
     │   Audio     │
     │  Playback   │
     └─────────────┘

Total Latency: 0.5s + 0.3s + 0.2s = 1.0s ✅
```

## Code Changes Needed

### 1. Fast TTS Server (pyttsx3)

```python
# tts_server_fast.py
import pyttsx3
from flask import Flask, request, send_file
import io

app = Flask(__name__)
engine = pyttsx3.init()

# Configure for speed
engine.setProperty('rate', 200)  # Faster speech
engine.setProperty('volume', 1.0)

@app.route('/synthesize', methods=['POST'])
def synthesize():
    text = request.json['text']
    language = request.json.get('language', 'en-IN')
    
    # Set voice based on language
    voices = engine.getProperty('voices')
    # Select appropriate voice
    
    # Generate audio (instant!)
    audio_buffer = io.BytesIO()
    engine.save_to_file(text, audio_buffer)
    engine.runAndWait()
    
    return send_file(audio_buffer, mimetype='audio/wav')
```

### 2. Streaming LLM

```javascript
// llmService.js - Add streaming
async chatStream(options, onChunk) {
  const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      ...options,
      stream: true, // Enable streaming
    }),
  });

  const reader = response.body.getReader();
  let buffer = '';
  
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    
    const chunk = new TextDecoder().decode(value);
    buffer += chunk;
    
    // Parse SSE format
    const lines = buffer.split('\n');
    buffer = lines.pop();
    
    for (const line of lines) {
      if (line.startsWith('data: ')) {
        const data = JSON.parse(line.slice(6));
        const content = data.choices[0]?.delta?.content;
        if (content) {
          onChunk(content); // Send to TTS immediately
        }
      }
    }
  }
}
```

### 3. WebSocket Endpoint

```javascript
// voiceSocket.js - Real-time voice
import { Server } from 'socket.io';

export function setupVoiceSocket(server) {
  const io = new Server(server, {
    cors: { origin: '*' }
  });

  io.on('connection', (socket) => {
    console.log('Voice client connected');

    socket.on('speech', async (data) => {
      const { text, agentId } = data;
      
      // Stream LLM response
      await llmService.chatStream({
        messages: [...],
      }, (chunk) => {
        // Send chunk to client immediately
        socket.emit('response-chunk', { text: chunk });
      });
    });
  });
}
```

## Expected Results

### Before Optimization
- User speaks: "Hello"
- Wait: 4-8 seconds ❌
- Agent responds: "Hi, how can I help?"

### After Optimization
- User speaks: "Hello"
- Wait: 0.5-1 second ✅
- Agent responds: "Hi, how can I help?"

## Next Steps

**Should I implement these optimizations?**

1. **Quick Win (30 min):** Switch to pyttsx3 + LLM streaming
   - Result: 4-8s → 1-2s

2. **Full Optimization (2 hours):** WebSocket + VAD + Audio streaming
   - Result: < 1s (Vapi-level speed)

**Which would you like me to do first?**
