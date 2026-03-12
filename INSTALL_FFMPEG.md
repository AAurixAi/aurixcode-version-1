# Install FFmpeg for Whisper

## Quick Fix: Use Browser Speech Recognition Instead

**For now, just switch to browser speech recognition:**

1. In Voice Call dialog, click "Using: Whisper AI"
2. It will switch to "Using: Browser (80-90% accurate)"
3. This works without FFmpeg!

## To Install FFmpeg (Optional - For Better Accuracy)

### Option 1: Download Manually (Easiest)

1. **Download FFmpeg:**
   - Go to: https://www.gyan.dev/ffmpeg/builds/
   - Download: `ffmpeg-release-essentials.zip`
   - Or direct link: https://www.gyan.dev/ffmpeg/builds/ffmpeg-release-essentials.zip

2. **Extract:**
   - Extract the ZIP file
   - You'll get a folder like `ffmpeg-6.0-essentials_build`

3. **Add to PATH:**
   - Copy the folder to `C:\ffmpeg`
   - Open System Properties → Environment Variables
   - Edit "Path" variable
   - Add: `C:\ffmpeg\bin`
   - Click OK

4. **Verify:**
   ```powershell
   ffmpeg -version
   ```

5. **Restart Whisper Server:**
   - Stop the current Whisper server (Ctrl+C in terminal)
   - Start again: `python whisper_server.py`

### Option 2: Install Chocolatey First

1. **Install Chocolatey:**
   ```powershell
   Set-ExecutionPolicy Bypass -Scope Process -Force
   [System.Net.ServicePointManager]::SecurityProtocol = [System.Net.ServicePointManager]::SecurityProtocol -bor 3072
   iex ((New-Object System.Net.WebClient).DownloadString('https://community.chocolatey.org/install.ps1'))
   ```

2. **Install FFmpeg:**
   ```powershell
   choco install ffmpeg
   ```

3. **Restart Whisper Server**

## For Now: Use Browser Speech Recognition

**You don't need FFmpeg right now!**

Just use the browser speech recognition:
- Click to switch from "Whisper AI" to "Browser"
- It works immediately
- 80-90% accuracy (still better than nothing)
- You can install FFmpeg later when you have time

## Or Use Text Input (Fastest!)

**Best option:**
- Type your message instead of speaking
- 100% accurate
- Instant (0s)
- No FFmpeg needed
- Agent still responds with voice!

**Just type in the text box at the bottom of Voice Call dialog.**
