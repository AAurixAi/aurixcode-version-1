# AI4Bharat Indic TTS Integration Plan

## Overview
AI4Bharat provides state-of-the-art Text-to-Speech models for 20+ Indian languages. We'll integrate their **Indic Parler-TTS** model into our voice agent platform.

## What is Indic Parler-TTS?

A multilingual TTS system that supports:
- **21 Languages**: Assamese, Bengali, Bodo, Dogri, English, Gujarati, Hindi, Kannada, Konkani, Maithili, Malayalam, Manipuri, Marathi, Nepali, Odia, Sanskrit, Santali, Sindhi, Tamil, Telugu, and Urdu
- **69 Speakers** across languages with different voice characteristics
- **Emotion Control**: Command, Anger, Narration, Conversation, Disgust, Fear, Happy, Neutral, Sad, Surprise
- **Voice Customization**: Pitch, speed, expressiveness, background noise, reverberation
- **High Quality**: Native speaker scores ranging from 75-99% naturalness

## Key Features

### 1. Language Support
The model automatically detects the language from the text prompt - no need to specify language explicitly.

### 2. Speaker Variety
Each language has multiple speakers with different characteristics:
- **Hindi**: Rohit (male), Divya (female), Aman (male), Rani (female)
- **Tamil**: Kavitha (female), Jaya (female)
- **Telugu**: Prakash (male), Lalitha (female), Kiran (male)
- **Bengali**: Arjun (male), Aditi (female), Tapan (male), Rashmi (female)
- **Gujarati**: Yash (male), Neha (female)
- **Kannada**: Suresh (male), Anu (female), Chetan (male), Vidya (female)
- **Malayalam**: Anjali (female), Anju (female), Harish (male)
- **Marathi**: Sanjay (male), Sunita (female), Nikhil (male), Radha (female)
- And many more...

### 3. Voice Description Control
Control speech characteristics using natural language descriptions:
```
"Divya speaks with a slightly higher pitch in a close-sounding environment. 
Her voice is clear, with subtle emotional depth and a normal pace."
```

## Integration Options

### Option 1: Hugging Face Inference API (Recommended for Quick Start)
- **Pros**: No setup, hosted by Hugging Face, easy to use
- **Cons**: Requires API key, may have rate limits, latency
- **Cost**: Free tier available, paid for production

### Option 2: Self-Hosted Model
- **Pros**: Full control, no API limits, lower latency
- **Cons**: Requires GPU (CUDA), more setup, maintenance
- **Requirements**: 
  - GPU with CUDA support
  - ~2GB VRAM
  - Python 3.8+
  - PyTorch with CUDA

### Option 3: Bhashini API
- **Pros**: Government-backed, free for Indian developers
- **Cons**: May have usage limits, requires registration
- **API**: https://tts.bhashini.ai/openapi/

## Implementation Plan

### Phase 1: Add Hugging Face Integration (Quick Win)
1. Create new service: `api/services/indicParlerTTSService.js`
2. Add Hugging Face API integration
3. Update voice selection UI to include Indic voices
4. Test with multiple languages

### Phase 2: Self-Hosted Option (For Production)
1. Set up Python server with Indic Parler-TTS
2. Create REST API endpoint
3. Integrate with existing TTS pipeline
4. Optimize for low latency

### Phase 3: Advanced Features
1. Add speaker selection UI
2. Implement emotion control
3. Add voice customization (pitch, speed, etc.)
4. Cache frequently used phrases

## Sample Code

### Using Hugging Face Inference API
```javascript
async function generateSpeech(text, language, speaker = 'default') {
  const response = await fetch(
    'https://api-inference.huggingface.co/models/ai4bharat/indic-parler-tts',
    {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.HUGGINGFACE_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        inputs: {
          text: text,
          description: getVoiceDescription(speaker, language)
        }
      })
    }
  );
  
  const audioBlob = await response.blob();
  return audioBlob;
}
```

### Self-Hosted Python Server
```python
from parler_tts import ParlerTTSForConditionalGeneration
from transformers import AutoTokenizer
import soundfile as sf
import torch

model = ParlerTTSForConditionalGeneration.from_pretrained(
    "ai4bharat/indic-parler-tts"
).to("cuda")

tokenizer = AutoTokenizer.from_pretrained("ai4bharat/indic-parler-tts")
description_tokenizer = AutoTokenizer.from_pretrained(
    model.config.text_encoder._name_or_path
)

def generate_speech(text, description):
    description_input_ids = description_tokenizer(
        description, return_tensors="pt"
    ).to("cuda")
    
    prompt_input_ids = tokenizer(text, return_tensors="pt").to("cuda")
    
    generation = model.generate(
        input_ids=description_input_ids.input_ids,
        attention_mask=description_input_ids.attention_mask,
        prompt_input_ids=prompt_input_ids.input_ids,
        prompt_attention_mask=prompt_input_ids.attention_mask
    )
    
    audio_arr = generation.cpu().numpy().squeeze()
    return audio_arr, model.config.sampling_rate
```

## Voice Descriptions by Language

### Hindi Speakers
- **Rohit**: "Rohit speaks with a moderate pitch at a normal pace. His voice is clear and natural."
- **Divya**: "Divya's voice is monotone yet slightly fast in delivery, with a very close recording."
- **Aman**: "Aman speaks with a deep voice at a moderate pace with clear pronunciation."
- **Rani**: "Rani speaks with a high pitch and expressive tone, conveying warmth and friendliness."

### Tamil Speakers
- **Kavitha**: "Kavitha speaks with a slightly higher pitch in a close-sounding environment."
- **Jaya**: "Jaya speaks at a moderate pace with clear, natural intonation."

### Telugu Speakers
- **Prakash**: "Prakash speaks with a moderate pitch and clear pronunciation."
- **Lalitha**: "Lalitha speaks with a high pitch and expressive, animated delivery."
- **Kiran**: "Kiran speaks at a fast pace with energetic and engaging tone."

## Next Steps

1. **Immediate**: Test Hugging Face API with sample texts
2. **Short-term**: Integrate into voice agent pipeline
3. **Medium-term**: Set up self-hosted server for production
4. **Long-term**: Add advanced voice customization features

## Resources

- **GitHub**: https://github.com/AI4Bharat/Indic-TTS
- **Hugging Face Model**: https://huggingface.co/ai4bharat/indic-parler-tts
- **Bhashini API**: https://tts.bhashini.ai/openapi/
- **Paper**: Natural language guidance of high-fidelity text-to-speech with synthetic annotations
- **License**: Apache 2.0 (permissive, commercial use allowed)

## Benefits for Our Platform

1. **Native Quality**: 75-99% naturalness scores from native speakers
2. **Wide Coverage**: 21 languages covering most of India
3. **Free & Open Source**: Apache 2.0 license
4. **Customizable**: Control pitch, speed, emotion, speaker
5. **No Vendor Lock-in**: Can self-host or use API
6. **Active Development**: Backed by AI4Bharat and Hugging Face

---

**Status**: Ready for implementation
**Priority**: High (significantly improves Indian language support)
**Effort**: Medium (2-3 days for basic integration)
