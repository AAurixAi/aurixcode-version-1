import express from 'express';
import { body, validationResult } from 'express-validator';
import agentService from '../services/agentService.js';
import { authenticate } from '../middleware/auth.js';
import { apiLimiter } from '../middleware/rateLimiter.js';
import logger from '../config/logger.js';

const router = express.Router();

// All routes require authentication
router.use(authenticate);
router.use(apiLimiter);

// Create agent
router.post(
  '/',
  [
    body('name').trim().notEmpty(),
    body('voiceModel').optional().isString(),
    body('language').optional().isString(),
    body('systemPrompt').optional().isString(),
    body('businessType').optional().isString(),
    body('temperature').optional().isFloat({ min: 0, max: 1 }),
    body('model').optional().isString(),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const agent = await agentService.createAgent(req.user.id, {
        ...req.body,
        organizationId: req.user.organizationId,
      });

      res.status(201).json(agent);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }
);

// Get all agents
router.get('/', async (req, res) => {
  try {
    const agents = await agentService.getAgents(req.user.id, req.user.organizationId);
    res.json(agents);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Get agent by ID
router.get('/:id', async (req, res) => {
  try {
    const agent = await agentService.getAgentById(req.params.id, req.user.id);
    res.json(agent);
  } catch (error) {
    res.status(404).json({ error: error.message });
  }
});

// Update agent
router.put('/:id', async (req, res) => {
  try {
    const agent = await agentService.updateAgent(req.params.id, req.user.id, req.body);
    res.json(agent);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Patch agent (partial update)
router.patch('/:id', async (req, res) => {
  try {
    const agent = await agentService.updateAgent(req.params.id, req.user.id, req.body);
    res.json(agent);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Delete agent
router.delete('/:id', async (req, res) => {
  try {
    await agentService.deleteAgent(req.params.id, req.user.id);
    res.json({ success: true });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Toggle agent status
router.post('/:id/toggle', async (req, res) => {
  try {
    const agent = await agentService.toggleAgentStatus(req.params.id, req.user.id);
    res.json(agent);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Get agent analytics
router.get('/:id/analytics', async (req, res) => {
  try {
    const period = req.query.period || '7d';
    const analytics = await agentService.getAgentAnalytics(req.params.id, req.user.id, period);
    res.json(analytics);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Test call endpoint (non-streaming, for text chat)
router.post('/test-call', async (req, res) => {
  try {
    const { agentId, message, conversationHistory } = req.body;
    
    // Get agent details
    const agent = await agentService.getAgentById(agentId, req.user.id);
    
    if (!agent) {
      return res.status(404).json({ error: 'Agent not found' });
    }

    // Import LLM service
    const llmService = (await import('../services/llmService.js')).default;
    
    // Language-specific instructions
    const languageInstructions = {
      'ta-IN': 'IMPORTANT: You MUST respond ONLY in Tamil language using Tamil script (தமிழ்). Do not use English.',
      'te-IN': 'IMPORTANT: You MUST respond ONLY in Telugu language using Telugu script (తెలుగు). Do not use English.',
      'hi-IN': 'IMPORTANT: You MUST respond ONLY in Hindi language using Devanagari script (हिन्दी). Do not use English.',
      'bn-IN': 'IMPORTANT: You MUST respond ONLY in Bengali language using Bengali script (বাংলা). Do not use English.',
      'mr-IN': 'IMPORTANT: You MUST respond ONLY in Marathi language using Devanagari script (मराठी). Do not use English.',
      'kn-IN': 'IMPORTANT: You MUST respond ONLY in Kannada language using Kannada script (ಕನ್ನಡ). Do not use English.',
      'ml-IN': 'IMPORTANT: You MUST respond ONLY in Malayalam language using Malayalam script (മലയാളം). Do not use English.',
      'gu-IN': 'IMPORTANT: You MUST respond ONLY in Gujarati language using Gujarati script (ગુજરાતી). Do not use English.',
      'pa-IN': 'IMPORTANT: You MUST respond ONLY in Punjabi language using Gurmukhi script (ਪੰਜਾਬੀ). Do not use English.',
      'ne-IN': 'IMPORTANT: You MUST respond ONLY in Nepali language using Devanagari script (नेपाली). Do not use English.',
      'sa-IN': 'IMPORTANT: You MUST respond ONLY in Sanskrit language using Devanagari script (संस्कृत). Do not use English.',
      'en-IN': '' // No special instruction for English
    };
    
    const languageInstruction = languageInstructions[agent.language] || '';
    const systemPrompt = languageInstruction 
      ? `${agent.systemPrompt || 'You are a helpful AI voice agent.'}\n\n${languageInstruction}`
      : agent.systemPrompt || 'You are a helpful AI voice agent. Provide concise and clear responses.';
    
    // Build messages array for LLM
    const messages = [
      {
        role: 'system',
        content: systemPrompt
      },
      // Add conversation history
      ...conversationHistory.map(msg => ({
        role: msg.role === 'assistant' ? 'assistant' : 'user',
        content: msg.content
      })),
      // Add current user message
      {
        role: 'user',
        content: message
      }
    ];

    // Get LLM response
    const response = await llmService.chat({
      messages,
      model: agent.model || 'openrouter/auto',
      temperature: agent.temperature || 0.7,
      stream: false
    });

    res.json({ response });
  } catch (error) {
    logger.error('Test call error', { error: error.message });
    res.status(500).json({ error: 'Failed to process test call' });
  }
});

// STREAMING endpoint for voice calls (LOW LATENCY)
router.post('/voice-call-stream', async (req, res) => {
  try {
    const { agentId, message, conversationHistory } = req.body;
    
    console.log('🎤 Voice call stream request:', { agentId, message, historyLength: conversationHistory?.length });
    
    // Get agent details
    const agent = await agentService.getAgentById(agentId, req.user.id);
    
    if (!agent) {
      console.error('❌ Agent not found:', agentId);
      return res.status(404).json({ error: 'Agent not found' });
    }

    console.log('✅ Agent found:', agent.name, agent.model);

    // Import LLM service
    const llmService = (await import('../services/llmService.js')).default;
    
    // Language-specific instructions
    const languageInstructions = {
      'ta-IN': 'IMPORTANT: You MUST respond ONLY in Tamil language using Tamil script (தமிழ்). Do not use English. Keep responses concise (2-3 sentences max).',
      'te-IN': 'IMPORTANT: You MUST respond ONLY in Telugu language using Telugu script (తెలుగు). Do not use English. Keep responses concise (2-3 sentences max).',
      'hi-IN': 'IMPORTANT: You MUST respond ONLY in Hindi language using Devanagari script (हिन्दी). Do not use English. Keep responses concise (2-3 sentences max).',
      'bn-IN': 'IMPORTANT: You MUST respond ONLY in Bengali language using Bengali script (বাংলা). Do not use English. Keep responses concise (2-3 sentences max).',
      'mr-IN': 'IMPORTANT: You MUST respond ONLY in Marathi language using Devanagari script (मराठी). Do not use English. Keep responses concise (2-3 sentences max).',
      'kn-IN': 'IMPORTANT: You MUST respond ONLY in Kannada language using Kannada script (ಕನ್ನಡ). Do not use English. Keep responses concise (2-3 sentences max).',
      'ml-IN': 'IMPORTANT: You MUST respond ONLY in Malayalam language using Malayalam script (മലയാളം). Do not use English. Keep responses concise (2-3 sentences max).',
      'gu-IN': 'IMPORTANT: You MUST respond ONLY in Gujarati language using Gujarati script (ગુજરાતી). Do not use English. Keep responses concise (2-3 sentences max).',
      'pa-IN': 'IMPORTANT: You MUST respond ONLY in Punjabi language using Gurmukhi script (ਪੰਜਾਬੀ). Do not use English. Keep responses concise (2-3 sentences max).',
      'ne-IN': 'IMPORTANT: You MUST respond ONLY in Nepali language using Devanagari script (नेपाली). Do not use English. Keep responses concise (2-3 sentences max).',
      'sa-IN': 'IMPORTANT: You MUST respond ONLY in Sanskrit language using Devanagari script (संस्कृत). Do not use English. Keep responses concise (2-3 sentences max).',
      'en-IN': 'Keep responses concise (2-3 sentences max) for voice conversation.'
    };
    
    const languageInstruction = languageInstructions[agent.language] || '';
    const systemPrompt = languageInstruction 
      ? `${agent.systemPrompt || 'You are a helpful AI voice agent.'}\n\n${languageInstruction}`
      : agent.systemPrompt || 'You are a helpful AI voice agent. Provide concise and clear responses for voice conversation.';
    
    // Build messages array for LLM
    const messages = [
      {
        role: 'system',
        content: systemPrompt
      },
      // Add conversation history
      ...conversationHistory.map(msg => ({
        role: msg.role === 'assistant' ? 'assistant' : 'user',
        content: msg.content
      })),
      // Add current user message
      {
        role: 'user',
        content: message
      }
    ];

    // Set headers for Server-Sent Events (SSE)
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no'); // Disable nginx buffering

    let fullResponse = '';
    let sentenceBuffer = '';
    let sentenceCount = 0;

    console.log('🚀 Starting LLM stream...');

    // Stream LLM response
    await llmService.streamChat({
      messages,
      model: agent.model || 'openrouter/auto',
      temperature: agent.temperature || 0.7,
      maxTokens: 150,
      onChunk: (chunk) => {
        console.log('📝 Chunk:', chunk);
        fullResponse += chunk;
        sentenceBuffer += chunk;

        // Check for sentence endings (., !, ?, । for Hindi, ।। for Sanskrit, etc.)
        const sentenceEndings = /[.!?।॥।।]/;
        
        if (sentenceEndings.test(chunk)) {
          // Found sentence ending - send complete sentence
          const sentence = sentenceBuffer.trim();
          if (sentence.length > 0) {
            sentenceCount++;
            res.write(`data: ${JSON.stringify({ 
              type: 'sentence', 
              content: sentence,
              index: sentenceCount,
              full: fullResponse 
            })}\n\n`);
            sentenceBuffer = '';
          }
        }
      }
    });

    console.log('✅ LLM stream complete. Full response length:', fullResponse.length);
    console.log('Full response:', fullResponse);

    // If no response, send error
    if (!fullResponse || fullResponse.trim().length === 0) {
      console.error('❌ Empty response from LLM!');
      res.write(`data: ${JSON.stringify({ 
        type: 'error', 
        error: 'AI returned empty response. Please try again.' 
      })}\n\n`);
      res.end();
      return;
    }

    // Send any remaining text as final sentence
    if (sentenceBuffer.trim().length > 0) {
      sentenceCount++;
      res.write(`data: ${JSON.stringify({ 
        type: 'sentence', 
        content: sentenceBuffer.trim(),
        index: sentenceCount,
        full: fullResponse 
      })}\n\n`);
    }

    // Send completion event
    res.write(`data: ${JSON.stringify({ 
      type: 'done', 
      full: fullResponse 
    })}\n\n`);

    res.end();
  } catch (error) {
    logger.error('Voice call streaming error', { error: error.message, stack: error.stack });
    console.error('❌ Voice call streaming error:', error);
    
    // Try to send error response
    try {
      res.write(`data: ${JSON.stringify({ 
        type: 'error', 
        error: error.message || 'Failed to process voice call' 
      })}\n\n`);
      res.end();
    } catch (writeError) {
      console.error('Failed to write error response:', writeError);
      if (!res.headersSent) {
        res.status(500).json({ error: error.message });
      }
    }
  }
});

export default router;
