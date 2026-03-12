# Piper TTS Setup Guide - 100% FREE Multiple Indian Voices

## What is Piper TTS?

Piper is a fast, local neural text-to-speech system that uses ONNX models. It's:
- **100% FREE** and open-source
- **High quality** - Near-human voices
- **Very fast** - 0.2-0.5 seconds generation
- **Multiple voices** - Male/Female options
- **Runs locally** - No API costs, no internet needed
- **Privacy-focused** - Data never leaves your server

## Comparison with Other Solutions

| Solution | Quality | Speed | Voices | Cost | Setup |
|----------|---------|-------|--------|------|-------|
| **Piper TTS** | ⭐⭐⭐⭐⭐ | 0.2-0.5s | Multiple | FREE | Medium |
| gTTS | ⭐⭐⭐ | 1-2s | Single | FREE | Easy |
| Sarvam AI | ⭐⭐⭐⭐⭐ | 0.5-1s | Multiple | Rs 0.30/min | Easy |
| ElevenLabs | ⭐⭐⭐⭐⭐ | 0.5-1s | Many | Rs 2-3/min | Easy |
| Browser TTS | ⭐⭐ | 1-2s | Varies | FREE | Very Easy |

## Installation Steps

### Step 1: Install Piper

#### On Windows:
```powershell
# Download Piper from GitHub releases
# https://github.com/rhasspy/piper/releases

# Download the Windows executable
Invoke-WebRequest -Uri "https://github.com/rhasspy/piper/releases/download/v1.2.0/piper_windows_amd64.zip" -OutFile "piper.zip"

# Extract
Expand-Archive -Path "piper.zip" -DestinationPath "piper"

# Add to PATH or copy piper.exe to your project folder
Copy-Item "piper\piper.exe" -Destination "C:\Users\Pawan Sri Kumar\Downloads\maahi-ai-platform-main\maahi-ai-platform-main\"
```

#### On Linux/Mac:
```bash
# Download Piper
wget https://github.com/rhasspy/piper/releases/download/v1.2.0/piper_linux_x86_64.tar.gz

# Extract
tar -xzf piper_linux_x86_64.tar.gz

# Make executable
chmod +x piper/piper

# Add to PATH
sudo cp piper/piper /usr/local/bin/
```

### Step 2: Download Voice Models

Piper uses ONNX models for each voice. Download from HuggingFace:

#### Hindi Voices:
```powershell
# Create models directory
mkdir piper_models

# Hindi Female
Invoke-WebRequest -Uri "https://huggingface.co/rhasspy/piper-voices/resolve/main/hi/hi_IN/female/medium/hi_IN-female-medium.onnx" -OutFile "piper_models\hi_IN-female-medium.onnx"
Invoke-WebRequest -Uri "https://huggingface.co/rhasspy/piper-voices/resolve/main/hi/hi_IN/female/medium/hi_IN-female-medium.onnx.json" -OutFile "piper_models\hi_IN-female-medium.onnx.json"

# Hindi Male
Invoke-WebRequest -Uri "https://huggingface.co/rhasspy/piper-voices/resolve/main/hi/hi_IN/male/medium/hi_IN-male-medium.onnx" -OutFile "piper_models\hi_IN-male-medium.onnx"
Invoke-WebRequest -Uri "https://huggingface.co/rhasspy/piper-voices/resolve/main/hi/hi_IN/male/medium/hi_IN-male-medium.onnx.json" -OutFile "piper_models\hi_IN-male-medium.onnx.json"
```

#### English (India) Voices:
```powershell
# English Female
Invoke-WebRequest -Uri "https://huggingface.co/rhasspy/piper-voices/resolve/main/en/en_IN/female/medium/en_IN-female-medium.onnx" -OutFile "piper_models\en_IN-female-medium.onnx"
Invoke-WebRequest -Uri "https://huggingface.co/rhasspy/piper-voices/resolve/main/en/en_IN/female/medium/en_IN-female-medium.onnx.json" -OutFile "piper_models\en_IN-female-medium.onnx.json"

# English Male
Invoke-WebRequest -Uri "https://huggingface.co/rhasspy/piper-voices/resolve/main/en/en_IN/male/medium/en_IN-male-medium.onnx" -OutFile "piper_models\en_IN-male-medium.onnx"
Invoke-WebRequest -Uri "https://huggingface.co/rhasspy/piper-voices/resolve/main/en/en_IN/male/medium/en_IN-male-medium.onnx.json" -OutFile "piper_models\en_IN-male-medium.onnx.json"
```

### Step 3: Test Piper

```powershell
# Test Hindi Female voice
echo "नमस्ते! मैं आपका AI सहायक हूं।" | piper --model piper_models\hi_IN-female-medium.onnx --config piper_models\hi_IN-female-medium.onnx.json --output_file test.wav

# Play the audio (Windows)
start test.wav
```

### Step 4: Install Python Dependencies

```powershell
pip install flask flask-cors gtts
```

### Step 5: Start Piper TTS Server

```powershell
python piper_tts_server.py
```

Server will start on `http://localhost:5002`

## Available Voices

### Currently Supported (Piper):
- **Hindi** - Female 1, Male 1
- **English (India)** - Female 1, Male 1

### Fallback to gTTS (until Piper adds them):
- Tamil, Telugu, Bengali, Marathi, Kannada, Malayalam, Gujarati, Punjabi

## API Usage

### Get Available Voices
```bash
GET http://localhost:5002/voices
```

Response:
```json
{
  "voices": {
    "hi-IN": [
      {"id": "female-1", "name": "Hindi Female 1", "type": "piper"},
      {"id": "male-1", "name": "Hindi Male 1", "type": "piper"}
    ],
    "en-IN": [
      {"id": "female-1", "name": "English (India) Female", "type": "piper"},
      {"id": "male-1", "name": "English (India) Male", "type": "piper"}
    ]
  }
}
```

### Synthesize Speech
```bash
POST http://localhost:5002/synthesize
Content-Type: application/json

{
  "text": "नमस्ते! मैं आपका AI सहायक हूं।",
  "language": "hi-IN",
  "voice": "female-1"
}
```

## Integration with AURIX AI

### Update TTS Service Route

Edit `api/routes/tts.js` or create new route:

```javascript
router.post('/synthesize', async (req, res) => {
  try {
    const { text, language, voice } = req.body;
    
    // Call Piper TTS server
    const response = await fetch('http://localhost:5002/synthesize', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, language, voice: voice || 'female-1' })
    });
    
    if (!response.ok) {
      throw new Error('TTS generation failed');
    }
    
    const audioBlob = await response.blob();
    res.set('Content-Type', 'audio/wav');
    res.send(Buffer.from(await audioBlob.arrayBuffer()));
    
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
```

### Update Agent Creation Form

Add voice selection dropdown in `src/pages/Agents.tsx`:

```tsx
<div className="space-y-2">
  <Label>Voice *</Label>
  <Select name="voice" defaultValue="female-1" required>
    <SelectTrigger className="bg-secondary border-border">
      <SelectValue />
    </SelectTrigger>
    <SelectContent>
      <SelectItem value="female-1">Female Voice 1</SelectItem>
      <SelectItem value="male-1">Male Voice 1</SelectItem>
      <SelectItem value="female-2">Female Voice 2</SelectItem>
      <SelectItem value="male-2">Male Voice 2</SelectItem>
    </SelectContent>
  </Select>
</div>
```

## Performance Optimization

### 1. Caching
Piper server already caches generated audio. First request: 0.5s, Cached: 0.1s

### 2. Pre-generate Common Phrases
```python
# Pre-generate greetings
common_phrases = [
    "Hello! How can I help you?",
    "Thank you for calling.",
    "Goodbye!",
    "Please hold on."
]

for phrase in common_phrases:
    synthesize(phrase, "en-IN", "female-1")
```

### 3. Use Medium Quality Models
- Low quality: Faster but robotic
- Medium quality: Best balance (RECOMMENDED)
- High quality: Slower but best quality

## Troubleshooting

### Error: "piper: command not found"
**Solution:** Add piper.exe to your PATH or copy it to project folder

### Error: "Model file not found"
**Solution:** Download the .onnx and .onnx.json files to piper_models folder

### Error: "Audio generation too slow"
**Solution:** Use medium quality models instead of high quality

### Error: "Voice sounds robotic"
**Solution:** Make sure you downloaded the correct model files

## Adding More Voices

### Browse Available Voices:
Visit: https://huggingface.co/rhasspy/piper-voices/tree/main

### Download New Voice:
1. Find your language folder (e.g., `ta` for Tamil)
2. Download both `.onnx` and `.onnx.json` files
3. Place in `piper_models` folder
4. Update `PIPER_VOICES` dict in `piper_tts_server.py`

## Cost Comparison

### Monthly Cost for 10,000 Minutes:

| Solution | Cost |
|----------|------|
| **Piper TTS** | **Rs 0** (FREE) |
| gTTS | Rs 0 (FREE) |
| Sarvam AI | Rs 3,000 |
| ElevenLabs | Rs 20,000-30,000 |
| Google Cloud TTS | Rs 6,000 |
| AWS Polly | Rs 6,400 |

## Hybrid Strategy (BEST APPROACH)

Use multiple TTS providers based on tier:

### Free Tier:
- **Primary:** Piper TTS (Hindi, English)
- **Fallback:** gTTS (other languages)

### Paid Tier:
- **Primary:** Piper TTS (all available)
- **Premium:** Sarvam AI (for best quality)
- **Fallback:** gTTS

### Enterprise:
- **Custom:** Train Piper models with company voices
- **Premium:** Sarvam AI or ElevenLabs
- **Fallback:** Piper TTS

## Next Steps

1. Install Piper and download models
2. Test with sample text
3. Start Piper TTS server
4. Update frontend to show voice options
5. Add voice preview functionality
6. Update database schema to store voice preference

---

**Made with ❤️ for AURIX AI Platform**
**100% FREE, High Quality, Multiple Voices!**
