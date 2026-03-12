import express from 'express';
import multer from 'multer';
import { body, validationResult } from 'express-validator';
import prisma from '../config/database.js';
import storageService from '../services/storageService.js';
import { documentQueue } from '../queues/jobQueue.js';
import { authenticate } from '../middleware/auth.js';
import { apiLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } });

router.use(authenticate);
router.use(apiLimiter);

// Upload document
router.post(
  '/upload',
  upload.single('file'),
  async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: 'No file uploaded' });
      }

      const { agentId } = req.body;

      // Verify agent ownership
      const agent = await prisma.agent.findFirst({
        where: { id: agentId, userId: req.user.id },
      });

      if (!agent) {
        return res.status(404).json({ error: 'Agent not found' });
      }

      // Upload to S3
      const uploadResult = await storageService.uploadFile(req.file, 'knowledge');

      // Create knowledge item
      const knowledgeItem = await prisma.knowledgeItem.create({
        data: {
          type: 'DOCUMENT',
          name: req.file.originalname,
          fileUrl: uploadResult.key,
          agentId,
          metadata: {
            size: req.file.size,
            mimetype: req.file.mimetype,
          },
        },
      });

      // Queue document processing
      await documentQueue.add({
        knowledgeItemId: knowledgeItem.id,
        fileUrl: uploadResult.key,
        type: 'DOCUMENT',
      });

      res.status(201).json(knowledgeItem);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }
);

// Add FAQ
router.post(
  '/faq',
  [
    body('agentId').notEmpty(),
    body('question').trim().notEmpty(),
    body('answer').trim().notEmpty(),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { agentId, question, answer } = req.body;

      // Verify agent ownership
      const agent = await prisma.agent.findFirst({
        where: { id: agentId, userId: req.user.id },
      });

      if (!agent) {
        return res.status(404).json({ error: 'Agent not found' });
      }

      const knowledgeItem = await prisma.knowledgeItem.create({
        data: {
          type: 'FAQ',
          name: question,
          content: `Q: ${question}\nA: ${answer}`,
          agentId,
        },
      });

      res.status(201).json(knowledgeItem);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }
);

// Add URL
router.post(
  '/url',
  [
    body('agentId').notEmpty(),
    body('url').isURL(),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { agentId, url } = req.body;

      // Verify agent ownership
      const agent = await prisma.agent.findFirst({
        where: { id: agentId, userId: req.user.id },
      });

      if (!agent) {
        return res.status(404).json({ error: 'Agent not found' });
      }

      const knowledgeItem = await prisma.knowledgeItem.create({
        data: {
          type: 'URL',
          name: url,
          fileUrl: url,
          agentId,
        },
      });

      // Queue website scraping
      await documentQueue.add({
        knowledgeItemId: knowledgeItem.id,
        fileUrl: url,
        type: 'URL',
      });

      res.status(201).json(knowledgeItem);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }
);

// Get knowledge items for agent
router.get('/agent/:agentId', async (req, res) => {
  try {
    const { agentId } = req.params;

    // Verify agent ownership
    const agent = await prisma.agent.findFirst({
      where: { id: agentId, userId: req.user.id },
    });

    if (!agent) {
      return res.status(404).json({ error: 'Agent not found' });
    }

    const items = await prisma.knowledgeItem.findMany({
      where: { agentId },
      orderBy: { createdAt: 'desc' },
    });

    res.json(items);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Delete knowledge item
router.delete('/:id', async (req, res) => {
  try {
    const item = await prisma.knowledgeItem.findFirst({
      where: {
        id: req.params.id,
        agent: { userId: req.user.id },
      },
    });

    if (!item) {
      return res.status(404).json({ error: 'Knowledge item not found' });
    }

    // Delete from S3 if it's a file
    if (item.fileUrl && item.type === 'DOCUMENT') {
      await storageService.deleteFile(item.fileUrl);
    }

    await prisma.knowledgeItem.delete({
      where: { id: req.params.id },
    });

    res.json({ success: true });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

export default router;
