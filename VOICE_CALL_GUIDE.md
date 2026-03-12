# Voice Call Feature - User Guide

## ✅ Voice Calling is Now Available!

You can now speak with your AI agents using your browser's built-in speech recognition and text-to-speech.

## How to Use Voice Calls

### Step 1: Navigate to Agents Page
Go to the Agents page in your AURIX AI dashboard.

### Step 2: Start a Voice Call
Click the three dots (⋮) on any agent card and select:
- **Voice Call** - Speak with the agent using your microphone
- **Text Chat** - Type messages to the agent

### Step 3: Grant Microphone Permission
When you start a voice call, your browser will ask for microphone permission. Click "Allow".

### Step 4: Talk to Your Agent
1. Click the **microphone button** to start speaking
2. Speak your message clearly
3. The agent will:
   - Convert your speech to text
   - Process your message with AI
   - Respond with voice (text-to-speech)
4. Click the microphone again for your next message

### Step 5: End the Call
Click the **"End Call"** button when you're done.

## Features

✅ **FREE** - Uses browser's built-in speech APIs (no API keys needed)
✅ **Multi-language** - Supports all languages configured in your agent
✅ **Real-time** - Instant speech recognition and response
✅ **Conversation History** - See the full conversation transcript
✅ **Visual Feedback** - See when the agent is listening or thinking

## Browser Compatibility

### Best Experience:
- ✅ Google Chrome (Windows/Mac/Linux)
- ✅ Microsoft Edge (Windows/Mac)
- ✅ Chrome on Android

### Limited Support:
- ⚠️ Safari (iOS/Mac) - May have limited voice options
- ⚠️ Firefox - Speech recognition may not work

### Recommended:
Use **Google Chrome** or **Microsoft Edge** for the best voice experience.

## Troubleshooting

### "Speech recognition is not supported"
- Switch to Chrome or Edge browser
- Make sure you're using a recent browser version

### Microphone not working
- Check browser permissions (click the lock icon in address bar)
- Make sure no other app is using your microphone
- Try refreshing the page

### Agent not speaking
- Check your computer's volume
- Make sure text-to-speech is enabled in your browser
- Try a different browser

### Voice sounds robotic
- This is normal - we're using browser's built-in voices
- For premium voices, you would need Deepgram + ElevenLabs API keys (paid)

## Language Support

The voice feature works with all languages you configure:
- English (US, UK, India)
- Hindi (हिन्दी)
- Tamil (தமிழ்)
- Telugu (తెలుగు)
- Spanish, French, and more

The quality of voice depends on your operating system's installed voices.

## Cost

**100% FREE** - No API costs, no subscriptions needed!

The browser-based voice feature uses:
- Web Speech API (built into Chrome/Edge)
- Speech Synthesis API (built into all modern browsers)

## Upgrading to Premium Voice

If you want higher quality voices, you can add:
1. **Deepgram API** - Professional speech-to-text ($0.0043/min)
2. **ElevenLabs API** - Natural AI voices ($0.30/1000 chars)

Add these keys to your `.env` file:
```
DEEPGRAM_API_KEY=your_key_here
ELEVENLABS_API_KEY=your_key_here
```

But the free browser version works great for testing!

---

**Status**: ✅ Ready to use
**Last Updated**: March 7, 2026
