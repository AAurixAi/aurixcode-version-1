# Voice Selection Implementation Guide

## ✅ Completed Steps

### 1. Database Migration
- Added `voiceProvider`, `voiceName`, and `voiceLang` fields to Agent model
- Migration applied successfully
- Database is ready for voice selection

### 2. Test Page Created
- `public/test-voices.html` - Working perfectly
- Shows all available voices
- Test functionality works

## 🔧 Implementation Steps

### Step 1: Add Voice Loading Hook

Add this to the top of Agents.tsx component (after existing useEffect hooks):

```typescript
// Load available browser voices
useEffect(() => {
  const loadVoices = () => {
    const voices = window.speechSynthesis.getVoices();
    setAvailableVoices(voices);
    console.log(`Loaded ${voices.length} voices`);
  };
  
  loadVoices();
  
  // Voices load asynchronously
  if (window.speechSynthesis.onvoiceschanged !== undefined) {
    window.speechSynthesis.onvoiceschanged = loadVoices;
  }
}, []);
```

### Step 2: Add Voice Preview Function

Add this function before the `handleCreate` function:

```typescript
const previewVoice = (voiceName: string, language: string) => {
  const sampleTexts: Record<string, string> = {
    'hi-IN': 'नमस्ते! मैं आपका AI सहायक हूं।',
    'ta-IN': 'வணக்கம்! நான் உங்கள் AI உதவியாளர்.',
    'te-IN': 'నమస్కారం! నేను మీ AI సహాయకుడిని.',
    'en-IN': 'Hello! I am your AI assistant.',
    'bn-IN': 'নমস্কার! আমি আপনার AI সহায়ক।',
    'mr-IN': 'नमस्कार! मी तुमचा AI सहाय्यक आहे।',
    'kn-IN': 'ನಮಸ್ಕಾರ! ನಾನು ನಿಮ್ಮ AI ಸಹಾಯಕ.',
    'ml-IN': 'നമസ്കാരം! ഞാൻ നിങ്ങളുടെ AI സഹായി.',
    'gu-IN': 'નમસ્તે! હું તમારો AI સહાયક છું.',
    'pa-IN': 'ਸਤ ਸ੍ਰੀ ਅਕਾਲ! ਮੈਂ ਤੁਹਾਡਾ AI ਸਹਾਇਕ ਹਾਂ.',
  };
  
  const text = sampleTexts[language] || 'Hello! This is a voice preview.';
  
  const voices = window.speechSynthesis.getVoices();
  const voice = voices.find(v => v.name === voiceName);
  
  if (voice) {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.voice = voice;
    utterance.rate = 1.0;
    utterance.pitch = 1.0;
    window.speechSynthesis.speak(utterance);
  }
};
```

### Step 3: Update handleCreate Function

Modify the `handleCreate` function to include voice selection:

```typescript
const handleCreate = async (e: React.FormEvent<HTMLFormElement>) => {
  e.preventDefault();
  const form = new FormData(e.currentTarget);
  
  const agentData = {
    name: form.get("name") as string,
    voiceModel: form.get("voiceModel") as string,
    language: form.get("language") as string,
    systemPrompt: form.get("systemPrompt") as string,
    greeting: form.get("greeting") as string,
    temperature: parseFloat(form.get("temperature") as string) || 0.7,
    maxTokens: parseInt(form.get("maxTokens") as string) || 150,
    // NEW: Voice selection fields
    voiceProvider: form.get("voiceProvider") as string || 'gtts',
    voiceName: form.get("voiceName") as string || null,
    voiceLang: form.get("voiceLang") as string || null,
  };

  // Rest of the function stays the same...
};
```

### Step 4: Add Voice Selection to Agent Creation Form

In the form inside the Dialog, add this section after the Language dropdown:

```tsx
{/* Voice Provider Selection */}
<div className="space-y-2">
  <Label>Voice Provider *</Label>
  <Select 
    name="voiceProvider" 
    defaultValue="gtts"
    onValueChange={(value) => setVoiceProvider(value as 'gtts' | 'browser')}
  >
    <SelectTrigger className="bg-secondary border-border">
      <SelectValue />
    </SelectTrigger>
    <SelectContent>
      <SelectItem value="gtts">
        <div className="flex items-center gap-2">
          <span>🌐 gTTS (Server)</span>
          <span className="text-xs text-muted-foreground">- Natural, all languages</span>
        </div>
      </SelectItem>
      <SelectItem value="browser">
        <div className="flex items-center gap-2">
          <span>🎙️ Browser Voices</span>
          <span className="text-xs text-muted-foreground">- Multiple options, instant</span>
        </div>
      </SelectItem>
    </SelectContent>
  </Select>
  <p className="text-xs text-muted-foreground">
    {voiceProvider === 'gtts' 
      ? 'Server-side TTS with consistent quality across all devices' 
      : 'Use system voices - quality varies by device'}
  </p>
</div>

{/* Browser Voice Selection (only show if browser provider selected) */}
{voiceProvider === 'browser' && (
  <div className="space-y-2">
    <Label>Select Voice *</Label>
    <Select 
      name="voiceName"
      value={selectedVoice}
      onValueChange={(value) => {
        setSelectedVoice(value);
        // Also store the voice language
        const voice = availableVoices.find(v => v.name === value);
        if (voice) {
          const langInput = document.querySelector('[name="voiceLang"]') as HTMLInputElement;
          if (langInput) langInput.value = voice.lang;
        }
      }}
    >
      <SelectTrigger className="bg-secondary border-border">
        <SelectValue placeholder="Choose a voice..." />
      </SelectTrigger>
      <SelectContent className="max-h-60">
        {/* Filter voices by selected language */}
        {availableVoices
          .filter(voice => {
            const selectedLang = (document.querySelector('[name="language"]') as HTMLSelectElement)?.value || 'en-IN';
            const langPrefix = selectedLang.split('-')[0];
            return voice.lang.startsWith(langPrefix) || voice.lang === selectedLang;
          })
          .map(voice => (
            <SelectItem key={voice.name} value={voice.name}>
              {voice.name} ({voice.lang})
            </SelectItem>
          ))}
      </SelectContent>
    </Select>
    
    {/* Hidden input to store voice language */}
    <input type="hidden" name="voiceLang" />
    
    {/* Voice Preview Button */}
    {selectedVoice && (
      <Button 
        type="button"
        variant="outline"
        size="sm"
        className="w-full"
        onClick={() => {
          const lang = (document.querySelector('[name="language"]') as HTMLSelectElement)?.value || 'en-IN';
          previewVoice(selectedVoice, lang);
        }}
      >
        🔊 Preview Voice
      </Button>
    )}
    
    <p className="text-xs text-muted-foreground">
      {availableVoices.filter(v => {
        const selectedLang = (document.querySelector('[name="language"]') as HTMLSelectElement)?.value || 'en-IN';
        const langPrefix = selectedLang.split('-')[0];
        return v.lang.startsWith(langPrefix);
      }).length} voices available for this language
    </p>
  </div>
)}
```

### Step 5: Update speakTextWithTTS Function

Modify the `speakTextWithTTS` function to support browser voices:

```typescript
const speakTextWithTTS = async (text: string, language: string = 'en-IN', agent?: Agent) => {
  // Check if agent has browser voice configured
  if (agent?.voiceProvider === 'browser' && agent.voiceName) {
    // Use browser voice
    const voices = window.speechSynthesis.getVoices();
    const voice = voices.find(v => v.name === agent.voiceName);
    
    if (voice) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.voice = voice;
      utterance.rate = 1.0;
      utterance.pitch = 1.0;
      window.speechSynthesis.speak(utterance);
      return; // Exit early, don't use gTTS
    }
  }
  
  // Fallback to gTTS (existing code)
  try {
    const token = localStorage.getItem("auth_token");
    const response = await fetch('http://localhost:3001/api/tts/synthesize', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify({
        text,
        language,
        gender: 'Female',
      }),
    });

    if (response.ok) {
      const audioBlob = await response.blob();
      const audioUrl = URL.createObjectURL(audioBlob);
      const audio = new Audio(audioUrl);
      audio.play();
      
      audio.onended = () => {
        URL.revokeObjectURL(audioUrl);
      };
    } else {
      // Fallback to browser TTS
      speakText(text);
    }
  } catch (error) {
    console.error('TTS error:', error);
    speakText(text);
  }
};
```

### Step 6: Update Voice Call Dialog

In the Voice Call Dialog, update the greeting to use the agent's voice settings:

```typescript
const startVoiceCall = (agent: Agent) => {
  setVoiceCallAgent(agent);
  setTestMessages([]);
  setIsVoiceActive(true);
  
  // Speak greeting using agent's voice settings
  const greeting = agent.greeting || 'Hello! How can I help you today?';
  setTestMessages([{ role: 'assistant', content: greeting }]);
  speakTextWithTTS(greeting, agent.language, agent); // Pass agent object
};
```

And update all other calls to `speakTextWithTTS` to pass the agent:

```typescript
// In getVoiceResponse function, update:
speakTextWithTTS(data.content, voiceCallAgent.language, voiceCallAgent);
```

## 📝 Summary of Changes

### Database:
- ✅ Added `voiceProvider`, `voiceName`, `voiceLang` fields
- ✅ Migration applied

### Frontend (Agents.tsx):
1. Add voice loading useEffect
2. Add voice preview function
3. Update handleCreate to save voice settings
4. Add voice provider selection to form
5. Add browser voice dropdown (conditional)
6. Add voice preview button
7. Update speakTextWithTTS to support browser voices
8. Update startVoiceCall to use agent voice settings

### Benefits:
- ✅ Users can choose between gTTS (server) or Browser voices
- ✅ Multiple voice options per language
- ✅ Voice preview before creating agent
- ✅ Saved per agent
- ✅ 100% FREE
- ✅ Works immediately

## 🚀 Testing After Implementation

1. Create new agent
2. Select language (e.g., Hindi)
3. Choose "Browser Voices" provider
4. Select a voice from dropdown
5. Click "Preview Voice" to test
6. Create agent
7. Start voice call
8. Agent should speak with selected voice

## 💡 Next Steps

After implementing this:
1. Test with different languages
2. Add voice selection to existing agents (edit functionality)
3. Show voice info in agent cards
4. Add voice statistics to analytics

---

**This gives you the same functionality as test-voices.html but integrated into your main application!**
