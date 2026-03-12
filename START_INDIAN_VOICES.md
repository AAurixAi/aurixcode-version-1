# Quick Start: Indian Language Voices

## Step 1: Install Python Dependencies

Open PowerShell and run:

```bash
cd "C:\Users\Pawan Sri Kumar\Downloads\maahi-ai-platform-main\maahi-ai-platform-main"

# Install Python packages
pip install torch transformers soundfile scipy flask flask-cors
```

## Step 2: Start TTS Server

In a NEW PowerShell window:

```bash
cd "C:\Users\Pawan Sri Kumar\Downloads\maahi-ai-platform-main\maahi-ai-platform-main"
python tts_server.py
```

Wait for it to load (first time takes 2-3 minutes to download model).

You should see:
```
🎙️  SVARA-TTS SERVER FOR AURIX AI
✅ Loaded 19 Indian languages
📡 Server starting on http://localhost:5000
```

## Step 3: Start Your Backend

In ANOTHER PowerShell window:

```bash
cd "C:\Users\Pawan Sri Kumar\Downloads\maahi-ai-platform-main\maahi-ai-platform-main"
npm run server:dev
```

## Step 4: Start Your Frontend

In ANOTHER PowerShell window:

```bash
cd "C:\Users\Pawan Sri Kumar\Downloads\maahi-ai-platform-main\maahi-ai-platform-main"
npm run dev
```

## Step 5: Test TTS

Open browser and go to:
```
http://localhost:3001/api/tts/health
```

You should see:
```json
{
  "status": "healthy",
  "message": "Svara-TTS server is running"
}
```

## Step 6: Test Tamil Voice

Go to:
```
http://localhost:3001/api/tts/test/ta-IN
```

You should hear Tamil speech!

## Step 7: Test Telugu Voice

Go to:
```
http://localhost:3001/api/tts/test/te-IN
```

You should hear Telugu speech!

## All Supported Languages

Test any language by changing the code:

- `ta-IN` - Tamil
- `te-IN` - Telugu
- `hi-IN` - Hindi
- `bn-IN` - Bengali
- `mr-IN` - Marathi
- `kn-IN` - Kannada
- `ml-IN` - Malayalam
- `gu-IN` - Gujarati
- `pa-IN` - Punjabi
- `en-IN` - English (Indian)

## Troubleshooting

### "Module not found" error
```bash
pip install torch transformers soundfile scipy flask flask-cors
```

### "Port 5000 already in use"
Kill the process:
```bash
Get-Process -Id (Get-NetTCPConnection -LocalPort 5000).OwningProcess | Stop-Process -Force
```

### TTS server not responding
1. Make sure Python is installed
2. Make sure all packages are installed
3. Check if port 5000 is free
4. Restart tts_server.py

## Next Steps

Once all 3 servers are running:
1. Go to http://localhost:8080
2. Login to your account
3. Create a Tamil or Telugu agent
4. Test voice call feature
5. The agent will speak in Tamil/Telugu!

## Summary

You need 3 terminals running:
1. **Terminal 1:** `python tts_server.py` (Port 5000)
2. **Terminal 2:** `npm run server:dev` (Port 3001)
3. **Terminal 3:** `npm run dev` (Port 8080)

All 100% FREE! No API costs!
