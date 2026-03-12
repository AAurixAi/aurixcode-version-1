import prisma from '../config/database.js';
import logger from '../config/logger.js';
import voiceService from './voiceService.js';
import llmService from './llmService.js';
import automationService from './automationService.js';

export class CallService {
  async createCall({ agentId, userId, callerPhone, duration, status, transcript }) {
    try {
      const callData = {
        agentId,
        userId,
        callerPhone,
        status: status || 'INITIATED',
        transcript: transcript || [],
      };

      // If duration is provided, it means the call is already completed
      if (duration !== undefined && duration > 0) {
        callData.duration = duration;
        if (status === 'COMPLETED' || status === 'FAILED') {
          callData.endedAt = new Date();
        }
      }

      const call = await prisma.call.create({
        data: callData,
        include: {
          agent: true,
        },
      });

      logger.info('Call created', { callId: call.id, agentId, userId, duration, status });
      
      // Trigger automations if call is completed
      if (status === 'COMPLETED' || status === 'FAILED') {
        this.triggerAutomations('call_ended', {
          callId: call.id,
          userId,
          agentId,
          agentName: call.agent.name,
          callerPhone,
          duration,
          status,
          transcript,
        }).catch(error => {
          logger.error('Automation trigger failed', { error: error.message });
        });
      }
      
      return call;
    } catch (error) {
      logger.error('Create call error', { error: error.message });
      throw error;
    }
  }

  /**
   * Trigger automations for call events
   */
  async triggerAutomations(trigger, data) {
    try {
      await automationService.executeTrigger(trigger, data);
    } catch (error) {
      logger.error('Failed to trigger automations', { 
        trigger, 
        error: error.message 
      });
      // Don't throw - automations failing shouldn't break the call
    }
  }

  async updateCallStatus(callId, status, metadata = {}) {
    try {
      const call = await prisma.call.update({
        where: { id: callId },
        data: {
          status,
          ...(status === 'COMPLETED' || status === 'FAILED' ? { endedAt: new Date() } : {}),
          ...(Object.keys(metadata).length > 0 ? { metadata } : {}),
        },
      });

      logger.info('Call status updated', { callId, status });
      
      return call;
    } catch (error) {
      logger.error('Update call status error', { error: error.message });
      throw error;
    }
  }

  async addTranscriptMessage(callId, role, text) {
    try {
      const call = await prisma.call.findUnique({
        where: { id: callId },
        select: { transcript: true },
      });

      const transcript = Array.isArray(call.transcript) ? call.transcript : [];
      transcript.push({
        role,
        text,
        timestamp: new Date().toISOString(),
      });

      await prisma.call.update({
        where: { id: callId },
        data: { transcript },
      });

      return transcript;
    } catch (error) {
      logger.error('Add transcript error', { error: error.message });
      throw error;
    }
  }

  async updateCallDuration(callId) {
    try {
      const call = await prisma.call.findUnique({
        where: { id: callId },
        select: { startedAt: true },
      });

      const duration = Math.floor((Date.now() - new Date(call.startedAt).getTime()) / 1000);

      await prisma.call.update({
        where: { id: callId },
        data: { duration },
      });

      return duration;
    } catch (error) {
      logger.error('Update duration error', { error: error.message });
      throw error;
    }
  }

  async getCalls(userId, filters = {}) {
    try {
      const where = { userId };

      if (filters.agentId) {
        where.agentId = filters.agentId;
      }

      if (filters.status) {
        where.status = filters.status;
      }

      if (filters.startDate || filters.endDate) {
        where.startedAt = {};
        if (filters.startDate) {
          where.startedAt.gte = new Date(filters.startDate);
        }
        if (filters.endDate) {
          where.startedAt.lte = new Date(filters.endDate);
        }
      }

      const calls = await prisma.call.findMany({
        where,
        include: {
          agent: {
            select: {
              id: true,
              name: true,
              voiceModel: true,
            },
          },
        },
        orderBy: { startedAt: 'desc' },
        take: filters.limit || 50,
        skip: filters.offset || 0,
      });

      return calls;
    } catch (error) {
      logger.error('Get calls error', { error: error.message });
      throw error;
    }
  }

  async getCallById(callId, userId) {
    try {
      const call = await prisma.call.findFirst({
        where: {
          id: callId,
          userId,
        },
        include: {
          agent: true,
        },
      });

      if (!call) {
        throw new Error('Call not found');
      }

      return call;
    } catch (error) {
      logger.error('Get call error', { error: error.message });
      throw error;
    }
  }

  async getCallAnalytics(userId, period = '7d') {
    try {
      const startDate = new Date();
      
      switch (period) {
        case '24h':
          startDate.setHours(startDate.getHours() - 24);
          break;
        case '7d':
          startDate.setDate(startDate.getDate() - 7);
          break;
        case '30d':
          startDate.setDate(startDate.getDate() - 30);
          break;
        default:
          startDate.setDate(startDate.getDate() - 7);
      }

      const calls = await prisma.call.findMany({
        where: {
          userId,
          startedAt: { gte: startDate },
        },
        select: {
          status: true,
          duration: true,
          startedAt: true,
        },
      });

      const totalCalls = calls.length;
      const completedCalls = calls.filter(c => c.status === 'COMPLETED').length;
      const avgDuration = calls.reduce((sum, c) => sum + c.duration, 0) / totalCalls || 0;

      return {
        totalCalls,
        completedCalls,
        completionRate: totalCalls > 0 ? (completedCalls / totalCalls) * 100 : 0,
        avgDuration: Math.round(avgDuration),
      };
    } catch (error) {
      logger.error('Get analytics error', { error: error.message });
      throw error;
    }
  }
}

export default new CallService();
