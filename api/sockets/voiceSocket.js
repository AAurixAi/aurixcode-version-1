import { Server } from 'socket.io';
import jwt from 'jsonwebtoken';
import prisma from '../config/database.js';
import callService from '../services/callService.js';
import voiceService from '../services/voiceService.js';
import llmService from '../services/llmService.js';
import logger from '../config/logger.js';

export function setupVoiceSocket(server) {
  const io = new Server(server, {
    cors: {
      origin: process.env.FRONTEND_URL || 'http://localhost:8080',
      credentials: true,
    },
  });

  // Authentication middleware
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token;
      
      if (!token) {
        return next(new Error('Authentication required'));
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await prisma.user.findUnique({
        where: { id: decoded.userId },
        select: { id: true, email: true, name: true, role: true, organizationId: true },
      });

      if (!user) {
        return next(new Error('User not found'));
      }

      socket.user = user;
      next();
    } catch (error) {
      next(new Error('Invalid token'));
    }
  });

  io.on('connection', (socket) => {
    logger.info('Client connected', { userId: socket.user.id, socketId: socket.id });

    // Start call
    socket.on('call:start', async (data) => {
      try {
        const { agentId, callerPhone } = data;

        // Get agent configuration
        const agent = await prisma.agent.findFirst({
          where: {
            id: agentId,
            userId: socket.user.id,
          },
        });

        if (!agent) {
          socket.emit('call:error', { error: 'Agent not found' });
          return;
        }

        // Create call record
        const call = await callService.createCall({
          agentId,
          userId: socket.user.id,
          callerPhone: callerPhone || 'browser-call',
        });

        socket.callId = call.id;
        socket.agent = agent;
        socket.conversationHistory = [];
        socket.sentenceCounter = 0; // Track sentence count for streaming

        // Initialize STT stream
        const sttConnection = await voiceService.createSTTStream(agent.language);
        socket.sttConnection = sttConnection;

        // Handle STT results with ULTRA-FAST processing
        sttConnection.on('Results', async (data) => {
          const transcript = data.channel.alternatives[0]?.transcript;
          
          // Process IMMEDIATELY - don't wait for perfect final
          if (transcript && transcript.trim().length > 0) {
            
            // Show interim results INSTANTLY for speed perception
            if (!data.is_final) {
              socket.emit('call:interim-transcript', {
                role: 'caller',
                text: transcript,
              });
            }
            
            // Process final results
            if (data.is_final) {
              logger.info('STT result', { 
                callId: call.id, 
                transcript,
                confidence: data.channel.alternatives[0]?.confidence 
              });
              
              // Add to conversation history
              socket.conversationHistory.push({
                role: 'user',
                content: transcript,
              });

              // Add to database transcript (async, don't wait)
              callService.addTranscriptMessage(call.id, 'caller', transcript).catch(err => {
                logger.error('Failed to save transcript', { error: err.message });
              });

              // Emit to client
              socket.emit('call:transcript', {
                role: 'caller',
                text: transcript,
              });

              // Get AI response IMMEDIATELY (don't await)
              handleAIResponse(socket, transcript).catch(err => {
                logger.error('AI response error', { error: err.message });
              });
            }
          }
        });

        sttConnection.on('UtteranceEnd', () => {
          logger.info('Utterance ended', { callId: call.id });
        });

        sttConnection.on('SpeechStarted', () => {
          logger.info('Speech started', { callId: call.id });
        });

        sttConnection.on('error', (error) => {
          logger.error('STT error', { error: error.message });
          socket.emit('call:error', { error: 'Speech recognition error' });
        });

        // Update call status
        await callService.updateCallStatus(call.id, 'ACTIVE');

        socket.emit('call:started', {
          callId: call.id,
          agent: {
            id: agent.id,
            name: agent.name,
            language: agent.language,
          },
        });

        // Send initial greeting
        const greeting = getGreeting(agent.language);
        await sendAIMessage(socket, greeting);

      } catch (error) {
        logger.error('Call start error', { error: error.message });
        socket.emit('call:error', { error: error.message });
      }
    });

    // Audio stream from client
    socket.on('call:audio', async (audioData) => {
      try {
        if (socket.sttConnection) {
          socket.sttConnection.send(audioData);
        }
      } catch (error) {
        logger.error('Audio processing error', { error: error.message });
      }
    });

    // End call
    socket.on('call:end', async () => {
      try {
        if (socket.callId) {
          await callService.updateCallStatus(socket.callId, 'COMPLETED');
          await callService.updateCallDuration(socket.callId);
          
          logger.info('Call ended', { callId: socket.callId });
        }

        if (socket.sttConnection) {
          socket.sttConnection.finish();
        }

        socket.emit('call:ended', { callId: socket.callId });
      } catch (error) {
        logger.error('Call end error', { error: error.message });
      }
    });

    // Disconnect
    socket.on('disconnect', async () => {
      logger.info('Client disconnected', { userId: socket.user.id, socketId: socket.id });
      
      if (socket.callId) {
        try {
          const call = await prisma.call.findUnique({
            where: { id: socket.callId },
            select: { status: true },
          });

          if (call && call.status === 'ACTIVE') {
            await callService.updateCallStatus(socket.callId, 'COMPLETED');
            await callService.updateCallDuration(socket.callId);
          }
        } catch (error) {
          logger.error('Disconnect cleanup error', { error: error.message });
        }
      }

      if (socket.sttConnection) {
        socket.sttConnection.finish();
      }
    });
  });

  return io;
}

// Helper function to handle AI response with sentence-level streaming
async function handleAIResponse(socket, userMessage) {
  try {
    const systemPrompt = llmService.getSystemPrompt(
      socket.agent.language,
      { systemPrompt: socket.agent.systemPrompt }
    );

    const messages = [
      { role: 'system', content: systemPrompt },
      ...socket.conversationHistory,
    ];

    // Get AI response with streaming and sentence-level TTS
    let fullResponse = '';
    let currentSentence = '';
    
    // Sentence delimiters for different languages
    const sentenceEnders = /[.!?।॥\n]/;
    
    await llmService.streamChat({
      messages,
      model: socket.agent.model,
      temperature: Math.min(socket.agent.temperature || 0.5, 0.5), // Cap at 0.5 for faster, focused responses
      maxTokens: 150, // Limit to ~30-40 words for voice (faster)
      onChunk: async (chunk) => {
        fullResponse += chunk;
        currentSentence += chunk;
        
        // Emit chunk to client for display
        socket.emit('call:ai-chunk', { chunk });
        
        // Check if we have a complete sentence
        if (sentenceEnders.test(chunk)) {
          const sentence = currentSentence.trim();
          
          // Only process sentences with meaningful content (more than 3 words)
          if (sentence.split(/\s+/).length > 3) {
            socket.sentenceCounter++;
            const sentenceIndex = socket.sentenceCounter;
            
            // Generate and stream TTS for this sentence immediately
            // Don't await - let it run in parallel with next sentence generation
            generateAndStreamTTS(socket, sentence, sentenceIndex).catch(err => {
              logger.error('Sentence TTS error', { error: err.message, sentence });
            });
          }
          
          currentSentence = '';
        }
      },
    });

    // Handle any remaining text that didn't end with punctuation
    if (currentSentence.trim().length > 0) {
      socket.sentenceCounter++;
      await generateAndStreamTTS(socket, currentSentence.trim(), socket.sentenceCounter);
    }

    // Add to conversation history
    socket.conversationHistory.push({
      role: 'assistant',
      content: fullResponse,
    });

    // Add to database transcript
    await callService.addTranscriptMessage(socket.callId, 'agent', fullResponse);

    // Send complete message
    socket.emit('call:transcript', {
      role: 'agent',
      text: fullResponse,
    });

  } catch (error) {
    logger.error('AI response error', { error: error.message });
    socket.emit('call:error', { error: 'Failed to get AI response' });
  }
}

// Helper function to generate and stream TTS for a sentence
async function generateAndStreamTTS(socket, text, sentenceIndex) {
  try {
    const voiceId = voiceService.getVoiceForLanguage(socket.agent.language);
    const audioStream = await voiceService.textToSpeech(text, voiceId, socket.agent.language);

    // Stream audio chunks immediately
    for await (const chunk of audioStream) {
      socket.emit('call:audio-response', {
        audio: chunk,
        sentenceIndex,
        text,
      });
    }

    logger.info('Sentence TTS streamed', { 
      callId: socket.callId, 
      sentenceIndex,
      textLength: text.length 
    });
  } catch (error) {
    logger.error('Sentence TTS error', { error: error.message, text });
    throw error;
  }
}

// Helper function to send AI message with TTS (for greetings)
async function sendAIMessage(socket, text) {
  try {
    const voiceId = voiceService.getVoiceForLanguage(socket.agent.language);
    const audioStream = await voiceService.textToSpeech(text, voiceId, socket.agent.language);

    // Use sentence index 0 for greetings
    const sentenceIndex = 0;
    
    // Stream audio chunks with sentence index
    for await (const chunk of audioStream) {
      socket.emit('call:audio-response', {
        audio: chunk,
        sentenceIndex,
        text,
      });
    }

    logger.info('TTS audio sent', { callId: socket.callId, textLength: text.length });
  } catch (error) {
    logger.error('TTS error', { error: error.message });
  }
}

// Helper function to get greeting
function getGreeting(language) {
  const greetings = {
    'hi-IN': 'नमस्ते, मैं आपका AI सहायक हूं। मैं आपकी कैसे मदद कर सकता हूं?',
    'ta-IN': 'வணக்கம், நான் உங்கள் AI உதவியாளர். நான் உங்களுக்கு எப்படி உதவலாம்?',
    'te-IN': 'నమస్తే, నేను మీ AI సహాయకుడిని. నేను మీకు ఎలా సహాయపడగలను?',
    'en-IN': 'Hello, I am your AI assistant. How can I help you today?',
  };

  return greetings[language] || greetings['en-IN'];
}
