import prisma from '../config/database.js';
import logger from '../config/logger.js';

export class AgentService {
  async createAgent(userId, data) {
    try {
      const agent = await prisma.agent.create({
        data: {
          ...data,
          userId,
          organizationId: data.organizationId,
        },
      });

      logger.info('Agent created', { agentId: agent.id, userId });
      
      return agent;
    } catch (error) {
      logger.error('Create agent error', { error: error.message });
      throw error;
    }
  }

  async getAgents(userId, organizationId) {
    try {
      const agents = await prisma.agent.findMany({
        where: {
          OR: [
            { userId },
            { organizationId },
          ],
        },
        include: {
          _count: {
            select: { calls: true },
          },
        },
        orderBy: { createdAt: 'desc' },
      });

      return agents;
    } catch (error) {
      logger.error('Get agents error', { error: error.message });
      throw error;
    }
  }

  async getAgentById(agentId, userId) {
    try {
      const agent = await prisma.agent.findFirst({
        where: {
          id: agentId,
          userId,
        },
        include: {
          _count: {
            select: {
              calls: true,
              knowledgeItems: true,
            },
          },
        },
      });

      if (!agent) {
        throw new Error('Agent not found');
      }

      return agent;
    } catch (error) {
      logger.error('Get agent error', { error: error.message });
      throw error;
    }
  }

  async updateAgent(agentId, userId, data) {
    try {
      const agent = await prisma.agent.updateMany({
        where: {
          id: agentId,
          userId,
        },
        data,
      });

      if (agent.count === 0) {
        throw new Error('Agent not found or unauthorized');
      }

      logger.info('Agent updated', { agentId, userId });
      
      return await this.getAgentById(agentId, userId);
    } catch (error) {
      logger.error('Update agent error', { error: error.message });
      throw error;
    }
  }

  async deleteAgent(agentId, userId) {
    try {
      const agent = await prisma.agent.deleteMany({
        where: {
          id: agentId,
          userId,
        },
      });

      if (agent.count === 0) {
        throw new Error('Agent not found or unauthorized');
      }

      logger.info('Agent deleted', { agentId, userId });
      
      return { success: true };
    } catch (error) {
      logger.error('Delete agent error', { error: error.message });
      throw error;
    }
  }

  async toggleAgentStatus(agentId, userId) {
    try {
      const agent = await this.getAgentById(agentId, userId);
      
      const newStatus = agent.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
      
      return await this.updateAgent(agentId, userId, { status: newStatus });
    } catch (error) {
      logger.error('Toggle agent status error', { error: error.message });
      throw error;
    }
  }

  async getAgentAnalytics(agentId, userId, period = '7d') {
    try {
      const agent = await this.getAgentById(agentId, userId);
      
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
      }

      const calls = await prisma.call.findMany({
        where: {
          agentId,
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
        agentId,
        agentName: agent.name,
        totalCalls,
        completedCalls,
        completionRate: totalCalls > 0 ? (completedCalls / totalCalls) * 100 : 0,
        avgDuration: Math.round(avgDuration),
        period,
      };
    } catch (error) {
      logger.error('Get agent analytics error', { error: error.message });
      throw error;
    }
  }
}

export default new AgentService();
