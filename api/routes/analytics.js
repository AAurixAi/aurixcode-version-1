import express from 'express';
import { authenticate } from '../middleware/auth.js';
import prisma from '../config/database.js';
import logger from '../config/logger.js';

const router = express.Router();

// Get dashboard statistics
router.get('/dashboard', authenticate, async (req, res) => {
  try {
    const userId = req.user.id;
    const now = new Date();
    const last30Days = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    const last7Days = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const previousMonth = new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000);

    // Total calls
    const totalCalls = await prisma.call.count({
      where: { userId },
    });

    // Calls this month
    const callsThisMonth = await prisma.call.count({
      where: {
        userId,
        startedAt: { gte: last30Days },
      },
    });

    // Calls previous month
    const callsPreviousMonth = await prisma.call.count({
      where: {
        userId,
        startedAt: {
          gte: previousMonth,
          lt: last30Days,
        },
      },
    });

    // Calculate change percentage
    const callsChange = callsPreviousMonth > 0 
      ? Math.round(((callsThisMonth - callsPreviousMonth) / callsPreviousMonth) * 100)
      : 100;

    // Get all calls with duration
    const callsWithDuration = await prisma.call.findMany({
      where: {
        userId,
        duration: { gt: 0 }, // Greater than 0 instead of not null
      },
      select: { duration: true },
    });

    // Calculate average duration
    const totalMinutes = callsWithDuration.reduce((sum, call) => sum + (call.duration || 0), 0);
    const avgDurationMinutes = callsWithDuration.length > 0 
      ? Math.round(totalMinutes / callsWithDuration.length)
      : 0;
    const avgDuration = `${Math.floor(avgDurationMinutes / 60)}:${String(avgDurationMinutes % 60).padStart(2, '0')}`;

    // Get agent stats
    const totalAgents = await prisma.agent.count({
      where: { userId },
    });

    const activeAgents = await prisma.agent.count({
      where: {
        userId,
        status: 'ACTIVE',
      },
    });

    // Completed calls
    const completedCalls = await prisma.call.count({
      where: {
        userId,
        status: 'COMPLETED',
      },
    });

    const completionRate = totalCalls > 0 
      ? Math.round((completedCalls / totalCalls) * 100)
      : 0;

    // Get trend data (last 7 days)
    const trendData = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
      const nextDate = new Date(date.getTime() + 24 * 60 * 60 * 1000);

      const calls = await prisma.call.count({
        where: {
          userId,
          startedAt: {
            gte: date,
            lt: nextDate,
          },
        },
      });

      trendData.push({
        date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        calls,
      });
    }

    // Get agent distribution
    const agentCalls = await prisma.call.groupBy({
      by: ['agentId'],
      where: { userId },
      _count: { id: true },
    });

    const agentDistribution = await Promise.all(
      agentCalls.slice(0, 5).map(async (ac) => {
        const agent = await prisma.agent.findUnique({
          where: { id: ac.agentId },
          select: { name: true },
        });
        return {
          name: agent?.name || 'Unknown',
          value: ac._count.id,
        };
      })
    );

    // Get recent calls
    const recentCallsData = await prisma.call.findMany({
      where: { userId },
      include: {
        agent: {
          select: { name: true },
        },
      },
      orderBy: { startedAt: 'desc' },
      take: 5,
    });

    const recentCalls = recentCallsData.map(call => {
      const duration = call.duration || 0;
      const timeAgo = getTimeAgo(call.startedAt);

      return {
        id: call.id,
        agentName: call.agent.name,
        callerPhone: call.callerPhone,
        duration: `${Math.floor(duration / 60)}:${String(duration % 60).padStart(2, '0')}`,
        timeAgo,
      };
    });

    res.json({
      totalCalls,
      activeCalls: 0, // No active calls tracking yet
      totalAgents,
      activeAgents,
      totalMinutes,
      totalCost: 0, // Will calculate based on usage
      avgDuration: Math.round(totalMinutes / (totalCalls || 1) * 60), // Convert to seconds
      completionRate,
      callsChange,
      trendData,
      agentDistribution,
      recentCalls,
    });
  } catch (error) {
    logger.error('Dashboard stats error', { error: error.message });
    res.status(500).json({ error: 'Failed to fetch dashboard stats' });
  }
});

// Helper function
function getTimeAgo(date) {
  const seconds = Math.floor((new Date().getTime() - date.getTime()) / 1000);

  if (seconds < 60) return 'Just now';
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  return `${Math.floor(seconds / 86400)}d ago`;
}

// Get call analytics over time
router.get('/calls-over-time', authenticate, async (req, res) => {
  try {
    const userId = req.user.id;
    const days = parseInt(req.query.days) || 7;
    
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);
    startDate.setHours(0, 0, 0, 0);

    const calls = await prisma.call.groupBy({
      by: ['startedAt'],
      where: {
        userId,
        startedAt: { gte: startDate },
      },
      _count: true,
    });

    // Group by day
    const callsByDay = {};
    calls.forEach(call => {
      const day = new Date(call.startedAt).toLocaleDateString('en-US', { weekday: 'short' });
      callsByDay[day] = (callsByDay[day] || 0) + call._count;
    });

    const data = Object.entries(callsByDay).map(([name, calls]) => ({
      name,
      calls,
    }));

    res.json(data);
  } catch (error) {
    logger.error('Calls over time error', { error: error.message });
    res.status(500).json({ error: 'Failed to fetch call analytics' });
  }
});

// Get agent performance
router.get('/agent-performance', authenticate, async (req, res) => {
  try {
    const userId = req.user.id;

    const agents = await prisma.agent.findMany({
      where: { userId },
      include: {
        calls: {
          where: {
            status: { in: ['COMPLETED', 'FAILED'] },
          },
          select: {
            duration: true,
            status: true,
          },
        },
      },
    });

    const performance = agents.map(agent => {
      const totalCalls = agent.calls.length;
      const completedCalls = agent.calls.filter(c => c.status === 'COMPLETED').length;
      const avgDuration = totalCalls > 0
        ? Math.floor(agent.calls.reduce((sum, call) => sum + call.duration, 0) / totalCalls)
        : 0;
      const successRate = totalCalls > 0
        ? Math.round((completedCalls / totalCalls) * 100)
        : 0;

      return {
        id: agent.id,
        name: agent.name,
        totalCalls,
        successRate,
        avgDuration,
      };
    });

    res.json(performance);
  } catch (error) {
    logger.error('Agent performance error', { error: error.message });
    res.status(500).json({ error: 'Failed to fetch agent performance' });
  }
});

export default router;
