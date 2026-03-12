import logger from '../config/logger.js';

export class AI4BharatTTSService {
  constructor() {
    this.apiKey = process.env.HUGGINGFACE_API_KEY;
    this.baseUrl = 'https://router.huggingface.co/models/ai4bharat/indic-parler-tts';
  }

  // Voice descriptions for AI4Bharat Indic Parler-TTS
  getVoiceDescription(voiceId, gender) {
    const descriptions = {
      // Hindi
      'hi-rohit': "Rohit speaks with a moderate pitch at a normal pace. His voice is clear and natural with a masculine tone.",
      'hi-divya': "Divya's voice is feminine, slightly fast in delivery, with a very close recording that almost has no background noise.",
      'hi-aman': "Aman speaks with a deep, masculine voice at a moderate pace with clear pronunciation.",
      'hi-rani': "Rani speaks with a high pitch and expressive feminine tone, conveying warmth and friendliness.",
      
      // Tamil
      'ta-kavitha': "Kavitha speaks with a slightly higher feminine pitch in a close-sounding environment. Her voice is clear.",
      'ta-jaya': "Jaya speaks at a moderate pace with clear, natural feminine intonation.",
      
      // Telugu
      'te-prakash': "Prakash speaks with a moderate masculine pitch and clear pronunciation.",
      'te-lalitha': "Lalitha speaks with a high feminine pitch and expressive, animated delivery.",
      'te-kiran': "Kiran speaks at a fast pace with energetic and engaging masculine tone.",
      
      // Bengali
      'bn-arjun': "Arjun speaks with a clear and natural masculine voice at a moderate pace.",
      'bn-aditi': "Aditi speaks with a slightly higher feminine pitch in a close-sounding environment. Her voice is clear, with subtle emotional depth.",
      'bn-tapan': "Tapan speaks at a moderate pace with a slightly monotone masculine tone. The recording is clear.",
      'bn-rashmi': "Rashmi speaks with a warm and natural feminine voice.",
      
      // Gujarati
      'gu-yash': "Yash speaks with a clear and professional masculine voice.",
      'gu-neha': "Neha speaks with a warm and friendly feminine tone.",
      
      // Kannada
      'kn-suresh': "Suresh speaks with a natural and clear masculine voice.",
      'kn-anu': "Anu speaks with an expressive and animated feminine delivery.",
      'kn-chetan': "Chetan speaks with a professional masculine tone.",
      'kn-vidya': "Vidya speaks with a warm and friendly feminine voice.",
      
      // Malayalam
      'ml-anjali': "Anjali speaks with a high feminine pitch and neutral tone in a clear, close-sounding environment.",
      'ml-harish': "Harish speaks with a clear and professional masculine voice.",
      'ml-anju': "Anju speaks with a warm and expressive feminine tone.",
      
      // Marathi
      'mr-sanjay': "Sanjay speaks with a clear and natural masculine voice.",
      'mr-sunita': "Sunita speaks with a high feminine pitch in a close environment. Her voice is clear, with slight dynamic changes.",
      'mr-nikhil': "Nikhil speaks with a professional and clear masculine voice.",
      'mr-radha': "Radha speaks with an expressive and warm feminine tone.",
      
      // English
      'en-thoma': "Thoma speaks with a clear British masculine accent at a moderate pace.",
      'en-mary': "Mary speaks with a professional and clear feminine voice.",
    };

    return descriptions[voiceId] || this.getDefaultDescription(gender);
  }

  getDefaultDescription(gender) {
    if (gender === 'male') {
      return "A clear and natural masculine voice with moderate pace and pitch.";
    } else {
      return "A clear and natural feminine voice with moderate pace and pitch.";
    }
  }

  async generateSpeech(text, voiceId, gender) {
    // AI4Bharat model requires local installation and cannot be used via Hugging Face Inference API
    // For now, we'll use a simple gender-based voice mapping with gTTS
    throw new Error('AI4Bharat TTS requires local installation. Please use the fallback gTTS service.');
  }

  // Check if API key is configured
  isConfigured() {
    return this.apiKey && this.apiKey !== 'hf_demo_key_replace_with_real_key';
  }
}

export default new AI4BharatTTSService();