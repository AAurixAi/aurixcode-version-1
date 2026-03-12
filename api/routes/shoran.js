import express from 'express';
import { authenticate } from '../middleware/auth.js';
import llmService from '../services/llmService.js';
import logger from '../config/logger.js';

const router = express.Router();

// Shoran AI Composer Chat Endpoint
router.post('/chat', authenticate, async (req, res) => {
  try {
    const { message, conversationHistory = [] } = req.body;
    
    if (!message || typeof message !== 'string') {
      return res.status(400).json({ error: 'Message is required' });
    }

    // Build conversation context for Shoran
    const systemPrompt = `You are Shoran, an intelligent AI Agent Composer for AURIX AI platform. You help users create powerful voice agents through natural conversation.

Your capabilities:
- Design agent personalities and behaviors
- Write effective system prompts for any business use case
- Configure voice settings, language, and AI parameters
- Build complex workflows and automations
- Optimize agent performance

When a user describes what they want, you should:
1. Ask clarifying questions if needed
2. Suggest agent configurations
3. Generate complete agent specifications
4. Provide system prompts that are engaging and effective

Available voice models: ElevenLabs (Adam-male, Bella-female), gTTS (male, female)
Available languages: English (en-IN), Hindi (hi-IN), Tamil (ta-IN), Telugu (te-IN)
Temperature range: 0.1 (focused) to 0.9 (creative)

When you generate an agent configuration, format it as JSON in your response and I'll extract it.

Be conversational, helpful, and enthusiastic about creating great voice agents. Use formatting to make responses engaging.`;

    // Prepare messages for LLM
    const messages = [
      { role: 'system', content: systemPrompt },
      ...conversationHistory.slice(-8).map(msg => ({
        role: msg.role === 'assistant' ? 'assistant' : 'user',
        content: msg.content
      })),
      { role: 'user', content: message }
    ];

    // Get response from LLM
    const response = await llmService.chat({
      messages,
      model: 'openai/gpt-4o-mini',
      temperature: 0.7
    });

    // Try to extract agent configuration from response
    let agentConfig = null;
    try {
      // Look for JSON in the response
      const jsonMatch = response.match(/```json\s*([\s\S]*?)\s*```/) || 
                       response.match(/\{[\s\S]*"name"[\s\S]*\}/);
      
      if (jsonMatch) {
        const jsonStr = jsonMatch[1] || jsonMatch[0];
        const parsed = JSON.parse(jsonStr);
        
        // Validate required fields
        if (parsed.name && parsed.systemPrompt) {
          agentConfig = {
            name: parsed.name,
            description: parsed.description || '',
            systemPrompt: parsed.systemPrompt,
            businessType: parsed.businessType || 'General',
            language: parsed.language || 'en-IN',
            voiceModel: parsed.voiceModel || 'ElevenLabs-Bella',
            temperature: parsed.temperature || 0.3,
            greeting: parsed.greeting || `Hello! I'm ${parsed.name}, how can I help you today?`
          };
        }
      }
    } catch (error) {
      logger.warn('Could not extract agent config from response', { error: error.message });
    }

    // Check if user is asking to create a specific type of agent
    const lowerMessage = message.toLowerCase();
    if (!agentConfig && (
      lowerMessage.includes('create') || 
      lowerMessage.includes('build') || 
      lowerMessage.includes('make') ||
      lowerMessage.includes('design')
    )) {
      // Generate a basic agent config based on the request
      agentConfig = generateBasicAgentConfig(message);
    }

    res.json({
      response,
      agentConfig
    });

  } catch (error) {
    logger.error('Shoran chat error', { error: error.message });
    res.status(500).json({ error: 'Failed to process chat request' });
  }
});

// Helper function to generate basic agent config
function generateBasicAgentConfig(userMessage) {
  const lowerMessage = userMessage.toLowerCase();
  
  // Detect business type
  let businessType = 'General';
  let agentName = 'AI Assistant';
  let systemPrompt = 'You are a helpful AI assistant. Provide clear and professional responses.';
  let voiceModel = 'ElevenLabs-Bella';
  
  if (lowerMessage.includes('customer support') || lowerMessage.includes('support')) {
    businessType = 'Customer Support';
    agentName = 'Support Agent';
    systemPrompt = 'You are a professional customer support agent. Help customers with their inquiries, be empathetic, and provide clear solutions. Always maintain a helpful and friendly tone.';
  } else if (lowerMessage.includes('restaurant') || lowerMessage.includes('booking') || lowerMessage.includes('reservation')) {
    businessType = 'Restaurant';
    agentName = 'Restaurant Assistant';
    systemPrompt = 'You are a restaurant reservation assistant. Help customers make bookings, answer questions about menu, timings, and availability. Be warm and welcoming.';
  } else if (lowerMessage.includes('healthcare') || lowerMessage.includes('medical') || lowerMessage.includes('appointment')) {
    businessType = 'Healthcare';
    agentName = 'Healthcare Scheduler';
    systemPrompt = 'You are a healthcare appointment scheduler. Help patients book appointments, provide information about services, and handle scheduling professionally and compassionately.';
  } else if (lowerMessage.includes('real estate') || lowerMessage.includes('property') || lowerMessage.includes('lead')) {
    businessType = 'Real Estate';
    agentName = 'Real Estate Agent';
    systemPrompt = 'You are a real estate lead qualification agent. Help potential buyers and sellers with property inquiries, schedule viewings, and gather relevant information professionally.';
  } else if (lowerMessage.includes('e-commerce') || lowerMessage.includes('shopping') || lowerMessage.includes('store')) {
    businessType = 'E-commerce';
    agentName = 'Shopping Assistant';
    systemPrompt = 'You are an e-commerce customer support agent. Help customers with product inquiries, order status, returns, and provide excellent shopping assistance.';
  }
  
  // Detect if male voice is preferred
  if (lowerMessage.includes('male') || lowerMessage.includes('man') || lowerMessage.includes('masculine')) {
    voiceModel = 'ElevenLabs-Adam';
  }
  
  return {
    name: agentName,
    description: `AI-powered ${businessType.toLowerCase()} agent`,
    systemPrompt,
    businessType,
    language: 'en-IN',
    voiceModel,
    temperature: 0.3,
    greeting: `Hello! I'm ${agentName}, how can I help you today?`
  };
}

export default router;