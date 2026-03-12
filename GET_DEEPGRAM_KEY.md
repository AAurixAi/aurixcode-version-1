# How to Get Deepgram API Key

## Quick Steps

### 1. Go to Deepgram Console
Visit: **https://console.deepgram.com/**

### 2. Sign Up / Login
- Click "Sign Up" if you don't have an account
- Or "Login" if you already have one
- Free tier includes **$200 credit** (enough for ~16,000 minutes!)

### 3. Create API Key
1. After login, go to **API Keys** section
2. Click **"Create a New API Key"**
3. Give it a name (e.g., "Aurix AI")
4. Copy the key (starts with something like `abc123...`)

### 4. Add to .env File
Open `maahi-ai-platform-main/.env` and replace:
```
DEEPGRAM_API_KEY=your_deepgram_api_key_here
```

With your actual key:
```
DEEPGRAM_API_KEY=abc123youractualkey456
```

### 5. Restart Backend
```bash
# Stop current server (Ctrl+C)
node api/server.js
```

### 6. Test It!
1. Go to Agents page
2. Click "Voice Call"
3. Toggle to "⚡ Deepgram Stream"
4. Click microphone
5. Start speaking!

## Free Tier Details

Deepgram offers generous free credits:
- **$200 free credit** for new accounts
- Nova-2 model: **$0.0125 per minute**
- That's **16,000 minutes** of transcription!
- Perfect for development and testing

## Pricing After Free Tier

If you use up the free credit:
- **Pay-as-you-go**: $0.0125/min for Nova-2
- **Growth plan**: $0.0100/min (with commitment)
- Still very affordable for production

## Alternative: Use Whisper Instead

If you don't want to sign up for Deepgram:
1. Just use **Whisper mode** (already working)
2. Toggle stays on "🎙️ Whisper AI"
3. Still get 90-92% accuracy
4. No Deepgram needed

## Troubleshooting

### "Could not start Deepgram"
- Make sure you added the API key to `.env`
- Restart the backend server
- Check the key is valid (no extra spaces)

### "API key not configured"
- Open `.env` file
- Find `DEEPGRAM_API_KEY=`
- Paste your key after the `=`
- Save file
- Restart server

### Still not working?
- The app will auto-switch to Whisper mode
- You can still use voice features
- Deepgram is optional (nice to have)

## Summary

1. Get free key from https://console.deepgram.com/
2. Add to `.env` file
3. Restart backend
4. Enjoy 95-98% accurate real-time transcription!

Or just keep using Whisper - it works great too! 🎙️
