/**
 * Svara-TTS Service
 * FREE Text-to-Speech for 19 Indian Languages
 */

import fetch from 'node-fetch';
import logger from '../config/logger.js';

class SvaraTtsService {
  constructor() {
    // TTS server runs locally on port 5000
    this.baseUrl = process.env.SVARA_TTS_URL || 'http://localhost:5000';
  }

  /**
   * Check if TTS server is running
   */
  async isHealthy() {
    try {
      const response = await fetch(`${this.baseUrl}/health`, {
        method: 'GET',
        timeout: 5000,
      });
      return response.ok;
    } catch (error) {
      logger.warn('Svara-TTS server not available', { error: error.message });
      return false;
    }
  }

  /**
   * Get list of supported languages
   */
  async getLanguages() {
    try {
      const response = await fetch(`${this.baseUrl}/languages`);
      if (!response.ok) {
        throw new Error('Failed to fetch languages');
      }
      return await response.json();
    } catch (error) {
      logger.error('Error fetching languages', { error: error.message });
      throw error;
    }
  }

  /**
   * Synthesize speech from text
   * @param {Object} options
   * @param {string} options.text - Text to synthesize
   * @param {string} options.language - Language code (e.g., 'ta-IN', 'te-IN')
   * @param {string} options.gender - 'Male' or 'Female'
   * @param {string} options.emotion - 'neutral', 'happy', 'sad', 'angry', 'fear', 'surprise'
   * @returns {Promise<Buffer>} Audio buffer
   */
  async synthesize({ text, language = 'en-IN', gender = 'Female', emotion = 'neutral' }) {
    try {
      logger.info('Synthesizing speech', { text, language, gender, emotion });

      const response = await fetch(`${this.baseUrl}/synthesize`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          text,
          language,
          gender,
          emotion,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'TTS synthesis failed');
      }

      // Return audio buffer
      const audioBuffer = await response.buffer();
      logger.info('Speech synthesized successfully', { 
        size: audioBuffer.length,
        language,
        gender 
      });

      return audioBuffer;
    } catch (error) {
      logger.error('TTS synthesis error', { error: error.message });
      throw error;
    }
  }

  /**
   * Get voice for language (helper method)
   */
  getVoiceForLanguage(language, gender = 'Female') {
    const languageMap = {
      'hi-IN': 'Hindi',
      'bn-IN': 'Bengali',
      'mr-IN': 'Marathi',
      'te-IN': 'Telugu',
      'ta-IN': 'Tamil',
      'kn-IN': 'Kannada',
      'ml-IN': 'Malayalam',
      'gu-IN': 'Gujarati',
      'pa-IN': 'Punjabi',
      'as-IN': 'Assamese',
      'en-IN': 'English',
    };

    const langName = languageMap[language] || 'English';
    return `${langName} (${gender})`;
  }

  /**
   * Test TTS with sample text
   */
  async test(language = 'en-IN') {
    const testTexts = {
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

    const text = testTexts[language] || testTexts['en-IN'];
    
    return await this.synthesize({
      text,
      language,
      gender: 'Female',
      emotion: 'neutral',
    });
  }
}

export default new SvaraTtsService();
