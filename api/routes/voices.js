import express from 'express';
import { authenticate } from '../middleware/auth.js';
import logger from '../config/logger.js';

const router = express.Router();

// Test voice endpoint (authenticated)
router.post('/test', authenticate, async (req, res) => {
  try {
    const { text, voiceId, language, gender } = req.body;
    
    if (!text || !voiceId) {
      return res.status(400).json({ error: 'Text and voiceId are required' });
    }
    
    logger.info('Voice test request', { voiceId, language, gender, textLength: text.length });
    
    // Try ElevenLabs first for proper male/female voice distinction
    if (process.env.ELEVENLABS_API_KEY) {
      try {
        logger.info('Using ElevenLabs for voice generation', { voiceId, gender });
        
        // Map gender to ElevenLabs voice IDs
        const elevenLabsVoiceId = getElevenLabsVoiceId(gender, language);
        
        const response = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${elevenLabsVoiceId}`, {
          method: 'POST',
          headers: {
            'Accept': 'audio/mpeg',
            'Content-Type': 'application/json',
            'xi-api-key': process.env.ELEVENLABS_API_KEY
          },
          body: JSON.stringify({
            text: text,
            model_id: 'eleven_multilingual_v2',
            voice_settings: {
              stability: 0.5,
              similarity_boost: 0.5
            }
          })
        });
        
        if (response.ok) {
          const audioBuffer = await response.arrayBuffer();
          
          // Send audio response
          res.set({
            'Content-Type': 'audio/mpeg',
            'Content-Length': audioBuffer.byteLength,
          });
          res.send(Buffer.from(audioBuffer));
          
          logger.info('ElevenLabs voice test completed', { voiceId, gender, elevenLabsVoiceId, audioSize: audioBuffer.byteLength });
          return;
        } else {
          const errorText = await response.text();
          logger.error('ElevenLabs API error', { status: response.status, error: errorText });
          throw new Error(`ElevenLabs API error: ${response.status}`);
        }
        
      } catch (elevenLabsError) {
        logger.error('ElevenLabs failed, falling back to gTTS', { error: elevenLabsError.message });
      }
    }
    
    // Fallback to enhanced gTTS with gender simulation
    logger.info('Using enhanced gTTS fallback with gender simulation');
    
    try {
      const audioBuffer = await generateGenderSpecificTTS(text, gender, language);
      
      // Send audio response
      res.set({
        'Content-Type': 'audio/mpeg',
        'Content-Length': audioBuffer.length,
      });
      res.send(audioBuffer);
      
      logger.info('Enhanced gTTS voice test completed with gender simulation', { voiceId, gender, audioSize: audioBuffer.length });
    } catch (gttsError) {
      logger.error('gTTS failed', { error: gttsError.message });
      res.status(500).json({ error: 'Failed to generate voice: ' + gttsError.message });
    }
    
  } catch (error) {
    logger.error('Voice test error', { error: error.message, stack: error.stack });
    res.status(500).json({ error: 'Failed to generate voice: ' + error.message });
  }
});

// Get available voices
router.get('/list', authenticate, async (req, res) => {
  try {
    const voices = [
      // Hindi
      { id: 'hi-rohit', name: 'Rohit', language: 'Hindi', gender: 'male', recommended: true },
      { id: 'hi-divya', name: 'Divya', language: 'Hindi', gender: 'female', recommended: true },
      { id: 'hi-aman', name: 'Aman', language: 'Hindi', gender: 'male', recommended: false },
      { id: 'hi-rani', name: 'Rani', language: 'Hindi', gender: 'female', recommended: false },
      
      // Tamil
      { id: 'ta-kavitha', name: 'Kavitha', language: 'Tamil', gender: 'female', recommended: false },
      { id: 'ta-jaya', name: 'Jaya', language: 'Tamil', gender: 'female', recommended: true },
      
      // Telugu
      { id: 'te-prakash', name: 'Prakash', language: 'Telugu', gender: 'male', recommended: true },
      { id: 'te-lalitha', name: 'Lalitha', language: 'Telugu', gender: 'female', recommended: true },
      { id: 'te-kiran', name: 'Kiran', language: 'Telugu', gender: 'male', recommended: false },
      
      // Bengali
      { id: 'bn-arjun', name: 'Arjun', language: 'Bengali', gender: 'male', recommended: true },
      { id: 'bn-aditi', name: 'Aditi', language: 'Bengali', gender: 'female', recommended: true },
      { id: 'bn-tapan', name: 'Tapan', language: 'Bengali', gender: 'male', recommended: false },
      { id: 'bn-rashmi', name: 'Rashmi', language: 'Bengali', gender: 'female', recommended: false },
      
      // Gujarati
      { id: 'gu-yash', name: 'Yash', language: 'Gujarati', gender: 'male', recommended: true },
      { id: 'gu-neha', name: 'Neha', language: 'Gujarati', gender: 'female', recommended: true },
      
      // Kannada
      { id: 'kn-suresh', name: 'Suresh', language: 'Kannada', gender: 'male', recommended: true },
      { id: 'kn-anu', name: 'Anu', language: 'Kannada', gender: 'female', recommended: true },
      { id: 'kn-chetan', name: 'Chetan', language: 'Kannada', gender: 'male', recommended: false },
      { id: 'kn-vidya', name: 'Vidya', language: 'Kannada', gender: 'female', recommended: false },
      
      // Malayalam
      { id: 'ml-anjali', name: 'Anjali', language: 'Malayalam', gender: 'female', recommended: true },
      { id: 'ml-harish', name: 'Harish', language: 'Malayalam', gender: 'male', recommended: true },
      { id: 'ml-anju', name: 'Anju', language: 'Malayalam', gender: 'female', recommended: false },
      
      // Marathi
      { id: 'mr-sanjay', name: 'Sanjay', language: 'Marathi', gender: 'male', recommended: true },
      { id: 'mr-sunita', name: 'Sunita', language: 'Marathi', gender: 'female', recommended: true },
      { id: 'mr-nikhil', name: 'Nikhil', language: 'Marathi', gender: 'male', recommended: false },
      { id: 'mr-radha', name: 'Radha', language: 'Marathi', gender: 'female', recommended: false },
      
      // English
      { id: 'en-thoma', name: 'Thoma', language: 'English', gender: 'male', recommended: true },
      { id: 'en-mary', name: 'Mary', language: 'English', gender: 'female', recommended: true },
    ];
    
    res.json({
      voices,
      elevenLabsEnabled: !!process.env.ELEVENLABS_API_KEY,
      totalVoices: voices.length
    });
  } catch (error) {
    logger.error('List voices error', { error: error.message });
    res.status(500).json({ error: 'Failed to list voices' });
  }
});

// Helper functions
function getLanguageCode(language) {
  const codes = {
    'Hindi': 'hi',
    'Tamil': 'ta',
    'Telugu': 'te',
    'Bengali': 'bn',
    'Gujarati': 'gu',
    'Kannada': 'kn',
    'Malayalam': 'ml',
    'Marathi': 'mr',
    'English': 'en',
  };
  return codes[language] || 'en';
}

function getElevenLabsVoiceId(gender, language) {
  // ElevenLabs voice IDs for male and female voices
  const voiceMap = {
    male: {
      'English': 'pNInz6obpgDQGcFmaJgB', // Adam - Deep male voice
      'Hindi': 'pNInz6obpgDQGcFmaJgB',   // Use Adam for Hindi male
      'Tamil': 'pNInz6obpgDQGcFmaJgB',   // Use Adam for Tamil male
      'Telugu': 'pNInz6obpgDQGcFmaJgB',  // Use Adam for Telugu male
      'Bengali': 'pNInz6obpgDQGcFmaJgB', // Use Adam for Bengali male
      'default': 'pNInz6obpgDQGcFmaJgB'  // Adam as default male
    },
    female: {
      'English': 'EXAVITQu4vr4xnSDxMaL', // Bella - Warm female voice
      'Hindi': 'EXAVITQu4vr4xnSDxMaL',   // Use Bella for Hindi female
      'Tamil': 'EXAVITQu4vr4xnSDxMaL',   // Use Bella for Tamil female
      'Telugu': 'EXAVITQu4vr4xnSDxMaL',  // Use Bella for Telugu female
      'Bengali': 'EXAVITQu4vr4xnSDxMaL', // Use Bella for Bengali female
      'default': 'EXAVITQu4vr4xnSDxMaL'  // Bella as default female
    }
  };
  
  const genderVoices = voiceMap[gender] || voiceMap.female;
  return genderVoices[language] || genderVoices.default;
}

// Alternative TTS using different approach for gender distinction
async function generateGenderSpecificTTS(text, gender, language) {
  const gTTS = (await import('gtts')).default;
  const concatStream = (await import('concat-stream')).default;
  
  // Use different language codes and text modifications for gender distinction
  let languageCode = getLanguageCode(language);
  let processedText = text;
  let gttsSlow = false;
  
  if (gender === 'male') {
    // For male voices, use slower speech and modify text
    processedText = text.toLowerCase();
    gttsSlow = true;
    
    // Try using different language variants that might sound more masculine
    if (language === 'English') {
      languageCode = 'en-au'; // Australian English tends to sound deeper
    }
  } else if (gender === 'female') {
    // For female voices, use normal speed and higher pitch indicators
    processedText = text;
    gttsSlow = false;
    
    // Use standard language codes for female voices
    if (language === 'English') {
      languageCode = 'en-us'; // US English for female
    }
  }
  
  const gtts = new gTTS(processedText, languageCode, gttsSlow);
  
  return new Promise((resolve, reject) => {
    gtts.stream()
      .pipe(concatStream((buffer) => {
        resolve(buffer);
      }))
      .on('error', reject);
  });
}

export default router;
