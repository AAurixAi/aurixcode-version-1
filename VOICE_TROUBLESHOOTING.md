# Voice Call Troubleshooting Guide

## "Could not recognize speech. Please try again." Error

This error happens when the browser's speech recognition can't understand what you said. Here's how to fix it:

### Quick Fixes

#### 1. Check Your Microphone
- Make sure your microphone is plugged in and working
- Test it in Windows Settings > System > Sound > Input
- Speak into the correct microphone (if you have multiple)

#### 2. Grant Microphone Permission
- Click the lock icon in your browser's address bar
- Make sure "Microphone" is set to "Allow"
- Refresh the page after changing permissions

#### 3. Speak Clearly
- Speak louder and more clearly
- Wait 1 second after clicking the mic button before speaking
- Speak for at least 2-3 seconds
- Don't speak too fast or too slow

#### 4. Check Your Internet
- Speech recognition requires internet connection
- Make sure you're online
- Try refreshing the page

#### 5. Use the Right Browser
- ✅ Best: Google Chrome or Microsoft Edge
- ⚠️ Limited: Firefox, Safari
- Use the latest version of your browser

### Advanced Fixes

#### Fix 1: Change Browser Language Settings
1. Go to Chrome Settings > Languages
2. Make sure your agent's language is installed
3. For English agents, add "English (United States)"
4. For Hindi agents, add "Hindi"
5. Restart your browser

#### Fix 2: Check Windows Speech Settings
1. Open Windows Settings
2. Go to Time & Language > Speech
3. Make sure "Speech language" matches your agent's language
4. Test the microphone in Windows Speech settings

#### Fix 3: Disable Browser Extensions
- Some extensions block microphone access
- Try disabling ad blockers or privacy extensions
- Test in Incognito/Private mode

#### Fix 4: Update Your Browser
- Make sure you're using the latest version
- Chrome: Settings > About Chrome
- Edge: Settings > About Microsoft Edge

### Alternative: Use Text Input

If speech recognition keeps failing, you can type instead:
1. Start a voice call
2. Look for the text input box at the bottom
3. Type your message and press Enter
4. The agent will still respond with voice!

### Common Error Messages

| Error | Meaning | Solution |
|-------|---------|----------|
| "No speech detected" | Microphone didn't pick up sound | Speak louder, check mic |
| "Microphone not found" | No microphone connected | Plug in a microphone |
| "Permission denied" | Browser blocked mic access | Allow microphone in browser settings |
| "Network error" | Internet connection issue | Check your internet |
| "Not supported" | Browser doesn't support speech | Use Chrome or Edge |

### Best Practices for Voice Calls

✅ **DO:**
- Use Chrome or Edge browser
- Speak clearly and at normal pace
- Wait for the mic icon to turn red before speaking
- Speak for 2-5 seconds
- Use a good quality microphone or headset
- Test in a quiet environment

❌ **DON'T:**
- Don't speak immediately after clicking mic
- Don't speak too quietly
- Don't use Safari or Firefox (limited support)
- Don't have background noise
- Don't speak for less than 1 second

### Testing Your Setup

1. **Test Microphone:**
   - Go to https://www.onlinemictest.com/
   - Check if your mic is working

2. **Test Speech Recognition:**
   - Go to https://www.google.com/
   - Click the microphone icon in search box
   - Try speaking - if Google understands you, AURIX will too

3. **Test Browser:**
   - Open Chrome or Edge
   - Make sure it's the latest version
   - Try voice call again

### Still Not Working?

If you've tried everything and it still doesn't work:

1. **Use Text Chat Instead:**
   - Click the three dots on your agent
   - Select "Text Chat" instead of "Voice Call"
   - Type your messages

2. **Check Browser Console:**
   - Press F12 to open Developer Tools
   - Click "Console" tab
   - Look for error messages
   - Share them with support

3. **Try Different Agent:**
   - Some languages work better than others
   - Try creating an English (US) agent
   - Test with that first

### Language-Specific Issues

**Hindi/Tamil/Telugu:**
- Make sure Windows has the language pack installed
- Go to Settings > Time & Language > Language
- Add the language and download speech pack
- Restart your computer

**English (India):**
- Works best with "en-IN" language setting
- May fall back to "en-US" if not available
- Both work fine for English

### Hardware Recommendations

For best results:
- ✅ USB headset with microphone
- ✅ Laptop built-in microphone (usually good)
- ✅ Bluetooth headset
- ⚠️ Phone earbuds (may have issues)
- ❌ Very cheap microphones

---

**Need More Help?**
- Check the browser console (F12) for detailed errors
- Try the text input fallback in voice call dialog
- Use "Text Chat" feature as alternative
