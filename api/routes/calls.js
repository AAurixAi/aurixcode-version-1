import express from 'express';
import { authenticate } from '../middleware/auth.js';
import prisma from '../config/database.js';
import logger from '../config/logger.js';

const router = express.Router();

// Get calls for authenticated user
router.get('/', authenticate, async (req, res) => {
  try {
    const userId = req.user.id;
    const limit = parseInt(req.query.limit) || 50;
    const offset = parseInt(req.query.offset) || 0;
    const status = req.query.status;

    const where = { userId };
    if (status) {
      where.status = status;
    }

    const calls = await prisma.call.findMany({
      where,
      include: {
        agent: {
          select: { name: true },
        },
      },
      orderBy: { startedAt: 'desc' },
      take: limit,
      skip: offset,
    });

    // Format calls for frontend
    const formattedCalls = calls.map(call => ({
      id: call.id,
      callerPhone: call.callerPhone,
      agent: { name: call.agent.name },
      duration: call.duration || 0,
      status: call.status,
      startedAt: call.startedAt.toISOString(),
      endedAt: call.endedAt?.toISOString() || null,
    }));

    res.json(formattedCalls);
  } catch (error) {
    logger.error('Get calls error', { error: error.message });
    res.status(500).json({ error: 'Failed to fetch calls' });
  }
});

// Get call by ID
router.get('/:id', authenticate, async (req, res) => {
  try {
    const userId = req.user.id;
    const callId = req.params.id;

    const call = await prisma.call.findFirst({
      where: { id: callId, userId },
      include: {
        agent: {
          select: { name: true, id: true },
        },
      },
    });

    if (!call) {
      return res.status(404).json({ error: 'Call not found' });
    }

    res.json({
      id: call.id,
      callerPhone: call.callerPhone,
      agent: call.agent,
      duration: call.duration || 0,
      status: call.status,
      startedAt: call.startedAt.toISOString(),
      endedAt: call.endedAt?.toISOString() || null,
      transcript: call.transcript,
      recording: call.recording,
      metadata: call.metadata,
    });
  } catch (error) {
    logger.error('Get call error', { error: error.message });
    res.status(500).json({ error: 'Failed to fetch call' });
  }
});

// Create a new call (for testing or manual creation)
router.post('/', authenticate, async (req, res) => {
  try {
    const userId = req.user.id;
    const { callerPhone, agentId } = req.body;

    if (!callerPhone || !agentId) {
      return res.status(400).json({ error: 'callerPhone and agentId are required' });
    }

    // Verify agent belongs to user
    const agent = await prisma.agent.findFirst({
      where: { id: agentId, userId },
    });

    if (!agent) {
      return res.status(404).json({ error: 'Agent not found' });
    }

    const call = await prisma.call.create({
      data: {
        callerPhone,
        agentId,
        userId,
        status: 'INITIATED',
      },
      include: {
        agent: {
          select: { name: true },
        },
      },
    });

    res.status(201).json({
      id: call.id,
      callerPhone: call.callerPhone,
      agent: { name: call.agent.name },
      duration: call.duration || 0,
      status: call.status,
      startedAt: call.startedAt.toISOString(),
      endedAt: call.endedAt?.toISOString() || null,
    });
  } catch (error) {
    logger.error('Create call error', { error: error.message });
    res.status(500).json({ error: 'Failed to create call' });
  }
});

// Update call status/duration
router.patch('/:id', authenticate, async (req, res) => {
  try {
    const userId = req.user.id;
    const callId = req.params.id;
    const { status, duration, endedAt, transcript, recording, metadata } = req.body;

    // Verify call belongs to user
    const existingCall = await prisma.call.findFirst({
      where: { id: callId, userId },
    });

    if (!existingCall) {
      return res.status(404).json({ error: 'Call not found' });
    }

    const updateData = {};
    if (status) updateData.status = status;
    if (duration !== undefined) updateData.duration = duration;
    if (endedAt) updateData.endedAt = new Date(endedAt);
    if (transcript) updateData.transcript = transcript;
    if (recording) updateData.recording = recording;
    if (metadata) updateData.metadata = metadata;

    const call = await prisma.call.update({
      where: { id: callId },
      data: updateData,
      include: {
        agent: {
          select: { name: true },
        },
      },
    });

    res.json({
      id: call.id,
      callerPhone: call.callerPhone,
      agent: { name: call.agent.name },
      duration: call.duration || 0,
      status: call.status,
      startedAt: call.startedAt.toISOString(),
      endedAt: call.endedAt?.toISOString() || null,
    });
  } catch (error) {
    logger.error('Update call error', { error: error.message });
    res.status(500).json({ error: 'Failed to update call' });
  }
});

export default router;