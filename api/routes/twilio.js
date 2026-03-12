import express from 'express';
import twilioService from '../services/twilioService.js';
import agentService from '../services/agentService.js';
import callService from '../services/callService.js';
import llmService from '../services/llmService.js';
import logger from '../config/logger.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

// Webhook for incoming calls (no auth - Twilio calls this)
router.post('/voice', async (req, res) => {
  try {
    const { CallSid, From, To } = req.body;
    const agentId = req.query.agentId;
    
    logger.info('Incoming call', { CallSid, From, To, agentId });
    
    if (!agentId) {
      // No agent specified - use default greeting
      const twiml = twilioService.generateTwiML(
        'Welcome to AURIX AI. Please configure an agent for this number.',
        null
      );
      return res.type('text/xml').send(twiml);
    }
    
    // Get agent
    const agent = await agentService.getAgentById(agentId);
    if (!agent) {
      const twiml = twilioService.generateTwiML('Agent not found. Goodbye.', null);
      return res.type('text/xml').send(twiml);
    }
    
    // Create call record
    await callService.createCall({
      agentId,
      userId: agent.userId,
      callerPhone: From,
      twilioCallSid: CallSid,
    });
    
    // Use agent's custom greeting if available, otherwise use default
    const greeting = agent.greeting || getGreeting(agent.language);
    console.log('📞 Using greeting for call:', greeting);
    
    const twiml = twilioService.generateGatherTwiML(
      greeting,
      `/api/twilio/process?agentId=${agentId}&callSid=${CallSid}`
    );
    
    res.type('text/xml').send(twiml);
  } catch (error) {
    logger.error('Voice webhook error', { error: error.message });
    const twiml = twilioService.generateTwiML('An error occurred. Please try again later.', null);
    res.type('text/xml').send(twiml);
  }
});

// Process speech input
router.post('/process', async (req, res) => {
  try {
    const { SpeechResult, CallSid } = req.body;
    const { agentId } = req.query;
    
    logger.info('Processing speech', { SpeechResult, CallSid, agentId });
    
    if (!SpeechResult) {
      const twiml = twilioService.generateGatherTwiML(
        'I didn\'t catch that. Could you please repeat?',
        `/api/twilio/process?agentId=${agentId}&callSid=${CallSid}`
      );
      return res.type('text/xml').send(twiml);
    }
    
    // Get agent
    const agent = await agentService.getAgentById(agentId);
    if (!agent) {
      const twiml = twilioService.generateTwiML('Agent not found. Goodbye.', null);
      return res.type('text/xml').send(twiml);
    }
    
    // Save transcript
    await callService.addTranscriptMessage(CallSid, 'caller', SpeechResult);
    
    // Get AI response
    const systemPrompt = llmService.getSystemPrompt(agent.language, { systemPrompt: agent.systemPrompt });
    const aiResponse = await llmService.chat({
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: SpeechResult }
      ],
      model: agent.model || 'openrouter/auto',
      temperature: agent.temperature || 0.7,
    });
    
    // Save AI response
    await callService.addTranscriptMessage(CallSid, 'agent', aiResponse);
    
    // Generate TwiML with AI response
    const twiml = twilioService.generateGatherTwiML(
      aiResponse,
      `/api/twilio/process?agentId=${agentId}&callSid=${CallSid}`
    );
    
    res.type('text/xml').send(twiml);
  } catch (error) {
    logger.error('Process webhook error', { error: error.message });
    const twiml = twilioService.generateTwiML('An error occurred. Please try again.', null);
    res.type('text/xml').send(twiml);
  }
});

// Call status callback
router.post('/status', async (req, res) => {
  try {
    const { CallSid, CallStatus } = req.body;
    
    logger.info('Call status update', { CallSid, CallStatus });
    
    if (CallStatus === 'completed') {
      await callService.updateCallStatus(CallSid, 'COMPLETED');
      await callService.updateCallDuration(CallSid);
    }
    
    res.sendStatus(200);
  } catch (error) {
    logger.error('Status webhook error', { error: error.message });
    res.sendStatus(500);
  }
});

// Get available numbers (authenticated)
router.get('/numbers/available', authenticate, async (req, res) => {
  try {
    const countryCode = req.query.country || 'US';
    const numbers = await twilioService.getAvailableNumbers(countryCode);
    res.json(numbers);
  } catch (error) {
    logger.error('Get available numbers error', { error: error.message });
    res.status(500).json({ error: error.message });
  }
});

// Purchase number (authenticated)
router.post('/numbers/purchase', authenticate, async (req, res) => {
  try {
    const { phoneNumber } = req.body;
    const number = await twilioService.purchaseNumber(phoneNumber);
    res.json(number);
  } catch (error) {
    logger.error('Purchase number error', { error: error.message });
    res.status(500).json({ error: error.message });
  }
});

// Make outbound call (authenticated)
router.post('/call', authenticate, async (req, res) => {
  try {
    const { to, agentId } = req.body;
    const call = await twilioService.makeCall(to, agentId);
    res.json(call);
  } catch (error) {
    logger.error('Make call error', { error: error.message });
    res.status(500).json({ error: error.message });
  }
});

// Send verification code (authenticated)
router.post('/verify/send', authenticate, async (req, res) => {
  try {
    const { phoneNumber } = req.body;
    
    if (!phoneNumber) {
      return res.status(400).json({ error: 'Phone number is required' });
    }
    
    const result = await twilioService.sendVerificationCode(phoneNumber);
    res.json(result);
  } catch (error) {
    logger.error('Send verification error', { error: error.message });
    res.status(500).json({ error: error.message });
  }
});

// Check verification code (authenticated)
router.post('/verify/check', authenticate, async (req, res) => {
  try {
    const { phoneNumber, code } = req.body;
    
    if (!phoneNumber || !code) {
      return res.status(400).json({ error: 'Phone number and code are required' });
    }
    
    const result = await twilioService.checkVerificationCode(phoneNumber, code);
    res.json(result);
  } catch (error) {
    logger.error('Check verification error', { error: error.message });
    res.status(500).json({ error: error.message });
  }
});

// Helper function
function getGreeting(language) {
  const greetings = {
    'hi-IN': 'नमस्ते, मैं आपका AI सहायक हूं। मैं आपकी कैसे मदद कर सकता हूं?',
    'ta-IN': 'வணக்கம், நான் உங்கள் AI உதவியாளர். நான் உங்களுக்கு எப்படி உதவலாம்?',
    'te-IN': 'నమస్తే, నేను మీ AI సహాయకుడిని. నేను మీకు ఎలా సహాయపడగలను?',
    'en-IN': 'Hello, I am your AI assistant. How can I help you today?',
  };
  return greetings[language] || greetings['en-IN'];
}

export default router;
