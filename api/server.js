import 'dotenv/config';
import express from 'express';
import { createServer } from 'http';
import cors from 'cors';
import helmet from 'helmet';
import session from 'express-session';

// Import routes
import authRoutes from './routes/auth.js';
import agentRoutes from './routes/agents.js';
import callRoutes from './routes/calls.js';
import knowledgeRoutes from './routes/knowledge.js';
import automationRoutes from './routes/automations.js';
import analyticsRoutes from './routes/analytics.js';
import billingRoutes from './routes/billing.js';
import ttsRoutes from './routes/tts.js';
import gmailRoutes from './routes/gmail.js';
import deepgramRoutes from './routes/deepgram.js';
import twilioRoutes from './routes/twilio.js';
import voicesRoutes from './routes/voices.js';
import shoranRoutes from './routes/shoran.js';

// Import middleware
import { apiLimiter } from './middleware/rateLimiter.js';

// Import services
import logger from './config/logger.js';
import { setupVoiceSocket } from './sockets/voiceSocket.js';

// Import queues
import './queues/jobQueue.js';

const app = express();
const server = createServer(app);

// Security middleware
app.use(helmet({
  contentSecurityPolicy: false,
  crossOriginEmbedderPolicy: false,
}));

// CORS
app.use(cors({
  origin: [
    process.env.FRONTEND_URL || 'http://localhost:8080',
    'http://localhost:8081',
    'http://localhost:8082'
  ],
  credentials: true,
}));

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Session
app.use(session({
  secret: process.env.SESSION_SECRET || 'your-session-secret',
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: process.env.NODE_ENV === 'production',
    httpOnly: true,
    maxAge: 24 * 60 * 60 * 1000, // 24 hours
  },
}));

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/agents', agentRoutes);
app.use('/api/calls', callRoutes);
app.use('/api/knowledge', knowledgeRoutes);
app.use('/api/automations', automationRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/billing', billingRoutes);
app.use('/api/tts', ttsRoutes);
app.use('/api/gmail', gmailRoutes);
app.use('/api/deepgram', deepgramRoutes);
app.use('/api/twilio', twilioRoutes);
app.use('/api/voices', voicesRoutes);
app.use('/api/shoran', shoranRoutes);

// Legacy chat endpoint (for backward compatibility)
app.post('/api/chat', apiLimiter, async (req, res) => {
  try {
    const apiKey = process.env.OPENROUTER_API_KEY;
    const { messages = [], model, temperature, language } = req.body || {};
    const chosenModel = typeof model === 'string' && model.trim() ? model.trim() : 'openrouter/free';
    const temp = typeof temperature === 'number' ? Math.max(0, Math.min(1, temperature)) : 0.2;
    const hasSystemMessage = messages.some((m) => m.role === 'system');
    const lang = typeof language === 'string' && language.trim() ? language.trim() : 'en-IN';
    
    const payload = {
      model: chosenModel,
      temperature: temp,
      messages: [
        ...(hasSystemMessage ? [] : [{
          role: 'system',
          content: 'You are AURIX AI, a helpful voice agent. Be precise and accurate.',
        }]),
        ...messages.map((m) => ({
          role: m.role === 'agent' ? 'assistant' : m.role === 'system' ? 'system' : 'user',
          content: m.text,
        })),
      ],
    };

    if (!apiKey) {
      const fallbacks = {
        'hi-IN': { hello: 'नमस्ते, मैं आपका AURIX AI एजेंट हूँ। मैं आज आपकी कैसे मदद कर सकता हूँ?' },
        'en-IN': { hello: 'Hello, I\'m your AURIX AI agent. How can I help you today?' },
      };
      const picked = fallbacks[lang] || fallbacks['en-IN'];
      return res.json({ text: picked.hello });
    }

    const resp = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
        'HTTP-Referer': process.env.FRONTEND_URL || 'http://localhost:8080',
        'X-Title': 'AURIX AI Voice',
      },
      body: JSON.stringify(payload),
    });

    if (!resp.ok) {
      const errText = await resp.text();
      return res.status(resp.status).json({ error: errText });
    }

    const data = await resp.json();
    const text = data?.choices?.[0]?.message?.content?.trim() || 'Sorry, I couldn\'t generate a response.';

    return res.json({ text });
  } catch (e) {
    logger.error('Chat endpoint error', { error: e.message });
    return res.status(500).json({ error: 'Server error' });
  }
});

// Error handling middleware
app.use((err, req, res, next) => {
  logger.error('Unhandled error', { error: err.message, stack: err.stack });
  res.status(500).json({ error: 'Internal server error' });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Not found' });
});

// Setup WebSocket
setupVoiceSocket(server);

// Start server
const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  logger.info(`🚀 Server running on http://localhost:${PORT}`);
  logger.info(`📡 WebSocket ready for real-time voice calls`);
  logger.info(`🔒 Environment: ${process.env.NODE_ENV || 'development'}`);
});
