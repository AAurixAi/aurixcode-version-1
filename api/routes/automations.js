import express from 'express';
import { body, validationResult } from 'express-validator';
import prisma from '../config/database.js';
import { authenticate } from '../middleware/auth.js';
import { apiLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();

router.use(authenticate);
router.use(apiLimiter);

// Create automation
router.post(
  '/',
  [
    body('name').trim().notEmpty(),
    body('trigger').trim().notEmpty(),
    body('action').trim().notEmpty(),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const automation = await prisma.automation.create({
        data: {
          ...req.body,
          userId: req.user.id,
          organizationId: req.user.organizationId || null,
        },
      });

      res.status(201).json(automation);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }
);

// Get all automations
router.get('/', async (req, res) => {
  try {
    const automations = await prisma.automation.findMany({
      where: { userId: req.user.id },
      include: {
        _count: {
          select: { executions: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json(automations);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Get automation by ID
router.get('/:id', async (req, res) => {
  try {
    const automation = await prisma.automation.findFirst({
      where: {
        id: req.params.id,
        userId: req.user.id,
      },
      include: {
        executions: {
          orderBy: { executedAt: 'desc' },
          take: 10,
        },
      },
    });

    if (!automation) {
      return res.status(404).json({ error: 'Automation not found' });
    }

    res.json(automation);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Update automation
router.put('/:id', async (req, res) => {
  try {
    const automation = await prisma.automation.updateMany({
      where: {
        id: req.params.id,
        userId: req.user.id,
      },
      data: req.body,
    });

    if (automation.count === 0) {
      return res.status(404).json({ error: 'Automation not found' });
    }

    const updated = await prisma.automation.findUnique({
      where: { id: req.params.id },
    });

    res.json(updated);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Toggle automation
router.post('/:id/toggle', async (req, res) => {
  try {
    const automation = await prisma.automation.findFirst({
      where: {
        id: req.params.id,
        userId: req.user.id,
      },
    });

    if (!automation) {
      return res.status(404).json({ error: 'Automation not found' });
    }

    const updated = await prisma.automation.update({
      where: { id: req.params.id },
      data: { enabled: !automation.enabled },
    });

    res.json(updated);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Delete automation
router.delete('/:id', async (req, res) => {
  try {
    const automation = await prisma.automation.deleteMany({
      where: {
        id: req.params.id,
        userId: req.user.id,
      },
    });

    if (automation.count === 0) {
      return res.status(404).json({ error: 'Automation not found' });
    }

    res.json({ success: true });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Test/trigger automation manually
router.post('/:id/test', async (req, res) => {
  try {
    const automation = await prisma.automation.findFirst({
      where: {
        id: req.params.id,
        userId: req.user.id,
      },
    });

    if (!automation) {
      return res.status(404).json({ error: 'Automation not found' });
    }

    // Import automation service
    const { default: automationService } = await import('../services/automationService.js');

    // Test data
    const testData = {
      userId: req.user.id,
      callId: 'test-call-id',
      agentId: 'test-agent-id',
      agentName: 'Test Agent',
      callerPhone: '+1234567890',
      duration: 120,
      status: 'COMPLETED',
      transcript: [
        { role: 'agent', text: 'Hello, how can I help you?' },
        { role: 'user', text: 'I need to book an appointment' },
      ],
    };

    const result = await automationService.executeAutomation(automation, testData);

    res.json({ 
      success: true, 
      message: 'Automation tested successfully',
      result 
    });
  } catch (error) {
    res.status(400).json({ 
      error: error.message,
      details: 'Check server logs for more information'
    });
  }
});

export default router;
