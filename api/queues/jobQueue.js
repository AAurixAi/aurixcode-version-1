import Queue from 'bull';
import redis from '../config/redis.js';
import logger from '../config/logger.js';
import documentService from '../services/documentService.js';
import storageService from '../services/storageService.js';
import prisma from '../config/database.js';

// Create queues
export const documentQueue = new Queue('document-processing', {
  redis: {
    host: process.env.REDIS_URL?.split('://')[1]?.split(':')[0] || 'localhost',
    port: parseInt(process.env.REDIS_URL?.split(':')[2]) || 6379,
  },
});

export const webhookQueue = new Queue('webhook-delivery', {
  redis: {
    host: process.env.REDIS_URL?.split('://')[1]?.split(':')[0] || 'localhost',
    port: parseInt(process.env.REDIS_URL?.split(':')[2]) || 6379,
  },
});

// Document processing job
documentQueue.process(async (job) => {
  const { knowledgeItemId, fileUrl, type } = job.data;
  
  try {
    logger.info('Processing document', { knowledgeItemId, type });
    
    let text = '';
    
    if (type === 'URL') {
      text = await documentService.scrapeWebsite(fileUrl);
    } else {
      // Download file from S3
      const signedUrl = await storageService.getSignedUrl(fileUrl);
      const response = await fetch(signedUrl);
      const buffer = Buffer.from(await response.arrayBuffer());
      
      text = await documentService.processDocument({
        buffer,
        mimetype: type === 'DOCUMENT' ? 'application/pdf' : 'text/plain',
      });
    }
    
    // Update knowledge item with extracted text
    await prisma.knowledgeItem.update({
      where: { id: knowledgeItemId },
      data: { content: text },
    });
    
    logger.info('Document processed', { knowledgeItemId, textLength: text.length });
    
    return { success: true, textLength: text.length };
  } catch (error) {
    logger.error('Document processing failed', { error: error.message, knowledgeItemId });
    throw error;
  }
});

// Webhook delivery job
webhookQueue.process(async (job) => {
  const { url, payload, event } = job.data;
  
  try {
    logger.info('Delivering webhook', { url, event });
    
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Maahi-Event': event,
      },
      body: JSON.stringify(payload),
    });
    
    if (!response.ok) {
      throw new Error(`Webhook delivery failed: ${response.statusText}`);
    }
    
    logger.info('Webhook delivered', { url, event, status: response.status });
    
    return { success: true, status: response.status };
  } catch (error) {
    logger.error('Webhook delivery failed', { error: error.message, url, event });
    throw error;
  }
});

// Error handlers
documentQueue.on('failed', (job, err) => {
  logger.error('Document job failed', { jobId: job.id, error: err.message });
});

webhookQueue.on('failed', (job, err) => {
  logger.error('Webhook job failed', { jobId: job.id, error: err.message });
});

logger.info('Job queues initialized');
