# Voice Testing Guide - Where to Test Voices

## Current Status

You have **3 different places** where voices are used in AURIX AI:

### 1. Live Call Simulator (Dashboard Page)
- **Location:** Dashboard page, bottom component
- **What you saw:** "Microsoft David" voice dropdown
- **Issue:** Dropdown might not be showing all voices properly
- **Voice Selection:** Should show all system voices

### 2. Voice Call Dialog (Agents Page)
- **Location:** Agents page → Click agent → Voice Call
- **Voice:** Uses gTTS server (port 5000) OR browser voices
- **Current:** Using gTTS (server-side)

### 3. Test Voices Page (NEW - I just created)
- **Location:** `http://localhost:8080/test-voices.html`
- **Purpose:** Test ALL available browser voices
- **Best for:** Seeing what voices you actually have

## How to Test Each One

### Option 1: Test Voices Page (RECOMMENDED)
This is the easiest way to see ALL your available voices:

1. Open browser
2. Go to: `http://localhost:8080/test-voices.html`
3. You'll see:
   - Total number of voices
   - Hindi voices count
   - Tamil voices count
   - All voices listed with test buttons

**This will show you EXACTLY what voices are available on your Windows system.**

### Option 2: Browser Console Test (QUICK)
1. Open any page in your browser
2. Press `F12` to open Developer Tools
3. Go to Console tab
4. Paste this code:

```javascript
// Load and display all voices
function showVoices() {
  const voices = speechSynthesis.getVoices();
  console.log(`Total voices: ${voices.length}`);
  
  // Show all voices
  voices.forEach((voice, index) => {
    console.log(`${index + 1}. ${voice.name} (${voice.lang})`);
  });
  
  // Show Indian voices only
  const indianVoices = voices.filter(v => 
    v.lang.startsWith('hi') || 
    v.lang.startsWith('ta') || 
    v.lang.startsWith('te') || 
    v.lang === 'en-IN'
  );
  
  console.log(`\nIndian voices: ${indianVoices.length}`);
  indianVoices.forEach(v => {
    console.log(`- ${v.name} (${v.lang})`);
  });
}

// Load voices (they load asynchronously)
if (speechSynthesis.getVoices().length > 0) {
  showVoices();
} else {
  speechSynthesis.onvoiceschanged = showVoices;
}
```

4. Press Enter
5. You'll see a list of ALL voices in the console

### Option 3: Test in Live Call Simulator
1. Go to Dashboard page
2. Scroll to "Live Call Simulator"
3. Click "Start Demo Call"
4. Wait for call to connect
5. Look for "Voice" dropdown
6. Click the dropdown (click the arrow, not the text)
7. You should see a list of voices

**If dropdown doesn't work:**
- Try refreshing the page
- Wait 2-3 seconds after page load
- Try clicking the dropdown arrow specifically

## What Voices Should You See on Windows?

### Windows 10/11 Built-in Voices:

**English:**
- Microsoft David (Male)
- Microsoft Zira (Female)
- Microsoft Mark (Male)

**Hindi:**
- Microsoft Hemant (Male)
- Microsoft Swara (Female)

**English (India):**
- Microsoft Heera (Female)
- Microsoft Ravi (Male)

**Tamil:**
- Microsoft Valluvar (Male)

**Telugu:**
- Microsoft Chitra (Female)

### If Using Chrome/Edge:
You'll also see Google voices:
- Google हिन्दी (Hindi)
- Google தமிழ் (Tamil)
- Google తెలుగు (Telugu)
- And more...

## Troubleshooting

### Problem: Only seeing "Microsoft David"
**Solution:**
1. Voices might not be loaded yet
2. Refresh the page and wait 3 seconds
3. Try the test-voices.html page instead

### Problem: No Indian voices showing
**Solution:**
1. Check Windows Speech settings
2. Go to: Settings → Time & Language → Speech
3. Add Indian language voices
4. Download language packs if needed

### Problem: Dropdown not clickable
**Solution:**
1. The dropdown might be disabled during call
2. Try before starting the call
3. Or use the test-voices.html page

### Problem: Voice sounds wrong
**Solution:**
1. Different browsers have different voices
2. Try Chrome or Edge for more options
3. Use the "Test Voice" button to preview

## Recommendation

**For now, use the test-voices.html page** because:
- ✅ Shows ALL available voices clearly
- ✅ Easy to test each voice
- ✅ No complex UI issues
- ✅ Can filter by language
- ✅ Adjust speed and pitch

**Once you know what voices you have, we can:**
1. Fix the Live Call Simulator dropdown
2. Add voice selection to Agent creation
3. Implement the hybrid gTTS + Browser voice strategy

## Next Steps

1. **Test your voices:**
   - Open `http://localhost:8080/test-voices.html`
   - See what voices you have
   - Test Hindi, Tamil, Telugu voices

2. **Report back:**
   - How many total voices?
   - How many Hindi voices?
   - How many Tamil voices?
   - Voice quality good enough?

3. **Then we decide:**
   - If voices are good → Implement browser voice selection
   - If voices are limited → Stick with gTTS
   - If voices are bad → Consider Sarvam AI (paid)

---

**Open the test page now and let me know what you see!**
`http://localhost:8080/test-voices.html`
