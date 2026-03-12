# ✅ NEW API KEY UPDATED!

## 🔄 RESTART BACKEND NOW:

### Option 1: Double-click this file
```
maahi-ai-platform-main/RESTART_BACKEND.bat
```

### Option 2: Manual restart
1. Go to terminal running backend
2. Press `Ctrl+C` to stop
3. Run: `node api/server.js`

## 🧪 THEN TEST:

1. Go to http://localhost:8080/agents
2. Click "Test Call" on any agent
3. Click microphone button
4. Say: "Hello, I want to book an appointment"
5. Wait for response

## 📊 WHAT YOU SHOULD SEE IN TERMINAL:

```
🎤 Voice call stream request: { agentId: '...', message: 'Hello...', historyLength: 0 }
✅ Agent found: Your Agent Name openrouter/auto
🚀 Starting LLM stream...
🤖 LLM Request: { model: 'openrouter/auto', temperature: 0.7, maxTokens: 150, messageCount: 3 }
📝 Chunk: Sure
📝 Chunk: ,
📝 Chunk:  I
📝 Chunk: 'd
📝 Chunk:  be
📝 Chunk:  happy
📝 Chunk:  to
📝 Chunk:  help
...
✅ LLM stream done. Total chunks: 45
✅ LLM stream complete. Full response length: 123
Full response: Sure, I'd be happy to help you book an appointment...
```

## ✅ WHAT YOU SHOULD SEE IN BROWSER:

- Your message appears
- AI response appears sentence by sentence
- Voice speaks the response

## ❌ IF STILL NOT WORKING:

Share the terminal logs with me!
