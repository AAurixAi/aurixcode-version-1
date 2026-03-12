import express from 'express';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

// Get Deepgram API key (protected endpoint)
router.get('/key', authenticate, (req, res) => {
  const apiKey = process.env.DEEPGRAM_API_KEY;
  
  if (!apiKey) {
    return res.status(500).json({ error: 'Deepgram API key not configured' });
  }
  
  res.json({ apiKey });
});

export default router;
