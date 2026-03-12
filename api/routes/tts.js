/**
 * TTS Routes - Text-to-Speech API
 */

import express from 'express';
import svaraTtsService from '../services/svaraTtsService.js';
import { authenticate } from '../middleware/auth.js';
import logger from '../config/logger.js';

const router = express.Router();

// Public health check (no auth required)
router.get('/health', async (req, res) => {
  try {
    const isHealthy = await svaraTtsService.isHealthy();
    res.json({
      status: isHealthy ? 'healthy' : 'unavailable',
      message: isHealthy 
        ? 'Svara-TTS server is running' 
        : 'Svara-TTS server is not available. Please start tts_server.py',
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get supported languages
router.get('/languages', authenticate, async (req, res) => {
  try {
    const languages = await svaraTtsService.getLanguages();
    res.json(languages);
  } catch (error) {
    logger.error('Error fetching languages', { error: error.message });
    res.status(500).json({ error: error.message });
  }
});

// Synthesize speech
router.post('/synthesize', authenticate, async (req, res) => {
  try {
    const { text, language, gender, emotion } = req.body;

    if (!text) {
      return res.status(400).json({ error: 'Text is required' });
    }

    const audioBuffer = await svaraTtsService.synthesize({
      text,
      language: language || 'en-IN',
      gender: gender || 'Female',
      emotion: emotion || 'neutral',
    });

    // Send audio file
    res.set({
      'Content-Type': 'audio/wav',
      'Content-Length': audioBuffer.length,
    });
    res.send(audioBuffer);
  } catch (error) {
    logger.error('TTS synthesis error', { error: error.message });
    res.status(500).json({ error: error.message });
  }
});

// Test TTS with sample text
router.get('/test', authenticate, async (req, res) => {
  try {
    const language = req.query.language || 'en-IN';
    const audioBuffer = await svaraTtsService.test(language);

    res.set({
      'Content-Type': 'audio/wav',
      'Content-Length': audioBuffer.length,
    });
    res.send(audioBuffer);
  } catch (error) {
    logger.error('TTS test error', { error: error.message });
    res.status(500).json({ error: error.message });
  }
});

// Test TTS with specific language
router.get('/test/:language', authenticate, async (req, res) => {
  try {
    const language = req.params.language;
    const audioBuffer = await svaraTtsService.test(language);

    res.set({
      'Content-Type': 'audio/wav',
      'Content-Length': audioBuffer.length,
    });
    res.send(audioBuffer);
  } catch (error) {
    logger.error('TTS test error', { error: error.message });
    res.status(500).json({ error: error.message });
  }
});

export default router;
