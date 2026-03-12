# Simple Voice Selection - Browser + gTTS (100% FREE)

## The Practical Solution

Since Piper TTS doesn't have all Indian languages yet, we'll use a hybrid approach that works RIGHT NOW:

### Strategy:
1. **gTTS** - Server-side TTS (current, works great)
2. **Browser Voices** - Client-side TTS with multiple voice options

## Why This Works Better:

### gTTS (Server-side):
- ✅ All 12 Indian languages
- ✅ Natural quality
- ✅ Caching for speed
- ✅ Already working

### Browser Voices (Client-side):
- ✅ Multiple voices per language (male/female)
- ✅ 100% FREE
- ✅ No server load
- ✅ Instant playback
- ✅ Works offline

## Implementation Plan

### Step 1: Add Voice Selection to Agent Form

Users can choose:
- **Voice Provider:** gTTS (Server) or Browser (Client)
- **Voice:** If browser, select from available voices

### Step 2: Update Database Schema

Add `voiceProvider` and `voiceId` fields to Agent model:

```prisma
model Agent {
  id              String   @id @default(cuid())
  name            String
  voiceModel      String   @default("nova")
  language        String   @default("en-IN")
  voiceProvider   String   @default("gtts")  // "gtts" or "browser"
  voiceId         String?                     // Browser voice ID
  // ... rest of fields
}
```

### Step 3: Frontend Implementation

#### Get Available Browser Voices:

```typescript
// Get all available voices
const getAvailableVoices = () => {
  return window.speechSynthesis.getVoices();
};

// Filter voices by language
const getVoicesForLanguage = (language: string) => {
  const voices = getAvailableVoices();
  return voices.filter(voice => 
    voice.lang.startsWith(language.split('-')[0])
  );
};

// Example: Get Hindi voices
const hindiVoices = getVoicesForLanguage('hi-IN');
// Returns: [
//   { name: "Microsoft Swara - Hindi (India)", lang: "hi-IN" },
//   { name: "Google हिन्दी", lang: "hi-IN" },
//   ...
// ]
```

#### Play with Selected Voice:

```typescript
const speakWithBrowserVoice = (text: string, voiceId: string) => {
  const voices = window.speechSynthesis.getVoices();
  const selectedVoice = voices.find(v => v.name === voiceId);
  
  const utterance = new SpeechSynthesisUtterance(text);
  if (selectedVoice) {
    utterance.voice = selectedVoice;
  }
  utterance.rate = 1.0;
  utterance.pitch = 1.0;
  
  window.speechSynthesis.speak(utterance);
};
```

### Step 4: Update Agent Creation Form

Add voice selection UI in `src/pages/Agents.tsx`:

```tsx
// Add state for voice provider
const [voiceProvider, setVoiceProvider] = useState('gtts');
const [availableVoices, setAvailableVoices] = useState<SpeechSynthesisVoice[]>([]);
const [selectedLanguage, setSelectedLanguage] = useState('en-IN');

// Load browser voices
useEffect(() => {
  const loadVoices = () => {
    const voices = window.speechSynthesis.getVoices();
    setAvailableVoices(voices);
  };
  
  loadVoices();
  window.speechSynthesis.onvoiceschanged = loadVoices;
}, []);

// Filter voices by selected language
const languageVoices = availableVoices.filter(voice => 
  voice.lang.startsWith(selectedLanguage.split('-')[0])
);

// In the form:
<div className="space-y-2">
  <Label>Voice Provider *</Label>
  <Select 
    name="voiceProvider" 
    value={voiceProvider}
    onValueChange={setVoiceProvider}
  >
    <SelectTrigger>
      <SelectValue />
    </SelectTrigger>
    <SelectContent>
      <SelectItem value="gtts">
        gTTS (Server) - Natural quality, all languages
      </SelectItem>
      <SelectItem value="browser">
        Browser Voices - Multiple options, instant playback
      </SelectItem>
    </SelectContent>
  </Select>
</div>

{voiceProvider === 'browser' && (
  <div className="space-y-2">
    <Label>Select Voice *</Label>
    <Select name="voiceId">
      <SelectTrigger>
        <SelectValue placeholder="Choose a voice" />
      </SelectTrigger>
      <SelectContent>
        {languageVoices.map(voice => (
          <SelectItem key={voice.name} value={voice.name}>
            {voice.name} ({voice.lang})
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
    <Button 
      type="button" 
      variant="outline" 
      size="sm"
      onClick={() => {
        const voiceSelect = document.querySelector('[name="voiceId"]') as HTMLSelectElement;
        const voiceName = voiceSelect?.value;
        if (voiceName) {
          speakWithBrowserVoice("Hello! This is a voice preview.", voiceName);
        }
      }}
    >
      🔊 Preview Voice
    </Button>
  </div>
)}
```

## Available Browser Voices by Language

### Windows 10/11 (Built-in):

**Hindi:**
- Microsoft Swara - Hindi (India) [Female]
- Microsoft Hemant - Hindi (India) [Male]

**English (India):**
- Microsoft Heera - English (India) [Female]
- Microsoft Ravi - English (India) [Male]

**Tamil:**
- Microsoft Valluvar - Tamil (India) [Male]

**Telugu:**
- Microsoft Chitra - Telugu (India) [Female]

### Chrome/Edge (Additional):
- Google voices for all languages
- Quality varies but generally good

### How to Check Your Available Voices:

Open browser console and run:
```javascript
speechSynthesis.getVoices().forEach(voice => {
  console.log(voice.name, voice.lang);
});
```

## Hybrid Playback Strategy

### For Best User Experience:

```typescript
const playAIResponse = async (text: string, agent: Agent) => {
  if (agent.voiceProvider === 'browser' && agent.voiceId) {
    // Use browser voice - instant, no server load
    speakWithBrowserVoice(text, agent.voiceId);
  } else {
    // Use gTTS - better quality, consistent
    const audioUrl = await fetchTTSAudio(text, agent.language);
    const audio = new Audio(audioUrl);
    audio.play();
  }
};
```

## Advantages of This Approach

### For Free Tier Users:
- ✅ Can choose between gTTS (consistent) or Browser (multiple voices)
- ✅ No API costs
- ✅ Works immediately

### For Paid Tier Users:
- ✅ Can add Sarvam AI later (premium option)
- ✅ Still have free options as fallback
- ✅ More flexibility

### For You (Developer):
- ✅ No complex setup (Piper, models, etc.)
- ✅ Works on all platforms
- ✅ All 12 languages supported NOW
- ✅ Easy to maintain

## Migration Path

### Phase 1 (Now): gTTS + Browser
- Implement voice selection
- Let users choose provider
- Add voice preview

### Phase 2 (Later): Add Sarvam AI
- Integrate Sarvam API for premium users
- Keep gTTS + Browser as free options

### Phase 3 (Future): Add Piper
- When Piper adds more Indian languages
- Use as another free option
- Best quality for free tier

## Database Migration

```sql
-- Add voice provider fields
ALTER TABLE "Agent" ADD COLUMN "voiceProvider" TEXT DEFAULT 'gtts';
ALTER TABLE "Agent" ADD COLUMN "voiceId" TEXT;
```

Or in Prisma:

```prisma
model Agent {
  // ... existing fields
  voiceProvider   String   @default("gtts")
  voiceId         String?
  // ... rest
}
```

## Summary

**Don't use Piper yet** because:
- ❌ Only Hindi + English available
- ❌ Complex setup
- ❌ Need to download large model files
- ❌ Not all languages supported

**Use gTTS + Browser instead** because:
- ✅ All 12 languages work NOW
- ✅ Simple implementation
- ✅ Multiple voice options
- ✅ 100% FREE
- ✅ No complex setup
- ✅ Works on Windows perfectly

**Later, add Sarvam AI** for premium users:
- ✅ Best quality
- ✅ Multiple voices
- ✅ Regional accents
- ✅ Only ₹0.30/min
- ✅ Easy API integration

---

**Recommendation: Implement gTTS + Browser voices first, add Sarvam AI for paid tier later.**
