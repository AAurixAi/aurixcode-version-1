import { createClient } from '@deepgram/sdk';
import { ElevenLabsClient } from 'elevenlabs';
import logger from '../config/logger.js';

export class VoiceService {
  constructor() {
    // Initialize Deepgram only if API key is provided
    this.deepgram = null;
    if (process.env.DEEPGRAM_API_KEY) {
      try {
        this.deepgram = createClient(process.env.DEEPGRAM_API_KEY);
      } catch (error) {
        console.warn('⚠️  Failed to initialize Deepgram:', error.message);
      }
    } else {
      console.warn('⚠️  Deepgram API key not found - voice features will be limited');
    }

    // Initialize ElevenLabs only if API key is provided
    this.elevenlabs = null;
    if (process.env.ELEVENLABS_API_KEY) {
      try {
        this.elevenlabs = new ElevenLabsClient({
          apiKey: process.env.ELEVENLABS_API_KEY,
        });
      } catch (error) {
        console.warn('⚠️  Failed to initialize ElevenLabs:', error.message);
      }
    } else {
      console.warn('⚠️  ElevenLabs API key not found - voice features will be limited');
    }
  }

  // Real-time Speech-to-Text with optimized settings
  async createSTTStream(language = 'en-IN') {
    if (!this.deepgram) {
      throw new Error('Deepgram API key not configured. Add DEEPGRAM_API_KEY to .env file.');
    }

    try {
      // ULTRA-FAST settings for Vapi-like speed
      const connection = this.deepgram.listen.live({
        model: 'nova-2',                    // Best accuracy model
        language: language,
        smart_format: true,                 // Auto-formatting
        punctuate: true,                    // Add punctuation
        interim_results: true,              // Get partial results FAST
        endpointing: 200,                   // 200ms silence (faster than 300ms)
        
        // SPEED-OPTIMIZED encoding
        encoding: 'linear16',               // High quality audio encoding
        sample_rate: 16000,                 // Optimal sample rate for speech
        channels: 1,                        // Mono audio
        
        // VAPI-LIKE SPEED optimizations
        vad_events: true,                   // Voice Activity Detection events
        utterance_end_ms: 800,              // End utterance after 800ms (faster)
        filler_words: false,                // Remove filler words
        
        // MINIMAL latency settings
        diarize: false,                     // Single speaker
        multichannel: false,
        alternatives: 1,                    // Only best result (faster)
        profanity_filter: false,            // No filtering (faster)
        redact: false,                      // No redaction (faster)
        
        // MAXIMUM SPEED
        no_delay: true,                     // Minimize latency
      });

      // Add connection error handling
      connection.on('error', (error) => {
        logger.error('Deepgram connection error', { error: error.message });
      });

      connection.on('close', () => {
        logger.info('Deepgram connection closed');
      });

      return connection;
    } catch (error) {
      logger.error('STT stream creation error', { error: error.message });
      throw error;
    }
  }

  // Text-to-Speech streaming
  async textToSpeech(text, voiceId = 'EXAVITQu4vr4xnSDxMaL', language = 'en') {
    if (!this.elevenlabs) {
      throw new Error('ElevenLabs API key not configured. Add ELEVENLABS_API_KEY to .env file.');
    }

    try {
      const audio = await this.elevenlabs.generate({
        voice: voiceId,
        text: text,
        model_id: 'eleven_multilingual_v2',
      });

      return audio;
    } catch (error) {
      logger.error('TTS error', { error: error.message });
      throw error;
    }
  }

  // Get available voices
  async getVoices() {
    if (!this.elevenlabs) {
      return [];
    }

    try {
      const voices = await this.elevenlabs.voices.getAll();
      return voices;
    } catch (error) {
      logger.error('Get voices error', { error: error.message });
      return [];
    }
  }

  // Language-specific voice mapping
  getVoiceForLanguage(language) {
    const voiceMap = {
      'en-IN': 'pNInz6obpgDQGcFmaJgB', // Indian English
      'hi-IN': 'nPczCjzI2devNBz1zQrb', // Hindi
      'ta-IN': 'TX3LPaxmHKxFdv7VOQHJ', // Tamil
      'en-US': 'EXAVITQu4vr4xnSDxMaL', // US English
      'en-GB': 'ThT5KcBeYPX3keUQqHPh', // UK English
    };

    return voiceMap[language] || voiceMap['en-IN'];
  }
}

export default new VoiceService();
