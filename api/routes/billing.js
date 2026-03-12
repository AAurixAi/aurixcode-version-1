import express from 'express';
import { authenticate } from '../middleware/auth.js';
import prisma from '../config/database.js';
import logger from '../config/logger.js';

const router = express.Router();

// Pricing plans configuration
const PRICING_PLANS = {
  free: {
    id: 'free',
    name: 'Free',
    price: 0,
    limits: {
      calls: 50,
      agents: 2,
      minutes: 100
    }
  },
  starter: {
    id: 'starter',
    name: 'Starter',
    price: 999,
    limits: {
      calls: 500,
      agents: 5,
      minutes: 1000
    }
  },
  pro: {
    id: 'pro',
    name: 'Professional',
    price: 2999,
    limits: {
      calls: 2000,
      agents: -1, // unlimited
      minutes: 5000
    }
  },
  enterprise: {
    id: 'enterprise',
    name: 'Enterprise',
    price: 9999,
    limits: {
      calls: -1, // unlimited
      agents: -1, // unlimited
      minutes: -1 // unlimited
    }
  }
};

// Get current subscription
router.get('/subscription', authenticate, async (req, res) => {
  try {
    const userId = req.user.id;
    
    // For now, return free plan as default
    // TODO: Get actual subscription from database
    const subscription = {
      plan: 'free',
      status: 'active',
      currentPeriodStart: new Date(),
      currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
      usage: {
        calls: 0,
        agents: 0,
        minutes: 0
      },
      limits: PRICING_PLANS.free.limits
    };

    res.json(subscription);
  } catch (error) {
    logger.error('Get subscription error', { error: error.message });
    res.status(500).json({ error: 'Failed to fetch subscription' });
  }
});

// Get pricing plans
router.get('/plans', authenticate, async (req, res) => {
  try {
    res.json({
      plans: Object.values(PRICING_PLANS),
      currency: 'INR'
    });
  } catch (error) {
    logger.error('Get plans error', { error: error.message });
    res.status(500).json({ error: 'Failed to fetch plans' });
  }
});

// Create payment intent (Razorpay integration placeholder)
router.post('/create-payment', authenticate, async (req, res) => {
  try {
    const { planId, billingCycle } = req.body;
    const userId = req.user.id;

    if (!PRICING_PLANS[planId]) {
      return res.status(400).json({ error: 'Invalid plan ID' });
    }

    const plan = PRICING_PLANS[planId];
    let amount = plan.price;

    // Apply yearly discount
    if (billingCycle === 'yearly') {
      amount = Math.floor(amount * 12 * 0.8); // 20% discount
    }

    // TODO: Integrate with Razorpay
    // For now, return a mock payment intent
    const paymentIntent = {
      id: `pi_${Date.now()}`,
      amount: amount * 100, // Razorpay expects amount in paise
      currency: 'INR',
      status: 'created',
      planId,
      billingCycle,
      userId
    };

    logger.info('Payment intent created', { paymentIntent, userId });

    res.json({
      paymentIntent,
      message: 'Payment intent created successfully. Razorpay integration coming soon.'
    });
  } catch (error) {
    logger.error('Create payment error', { error: error.message });
    res.status(500).json({ error: 'Failed to create payment' });
  }
});

// Confirm payment (webhook handler for Razorpay)
router.post('/confirm-payment', authenticate, async (req, res) => {
  try {
    const { paymentId, planId, billingCycle } = req.body;
    const userId = req.user.id;

    // TODO: Verify payment with Razorpay
    // For now, simulate successful payment
    
    logger.info('Payment confirmed', { paymentId, planId, userId });

    // TODO: Update user subscription in database
    // await updateUserSubscription(userId, planId, billingCycle);

    res.json({
      success: true,
      message: 'Payment confirmed and subscription updated'
    });
  } catch (error) {
    logger.error('Confirm payment error', { error: error.message });
    res.status(500).json({ error: 'Failed to confirm payment' });
  }
});

// Get usage statistics
router.get('/usage', authenticate, async (req, res) => {
  try {
    const userId = req.user.id;
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    // Get current month usage
    const [callCount, agentCount, totalMinutes] = await Promise.all([
      prisma.call.count({
        where: {
          userId,
          startedAt: { gte: startOfMonth }
        }
      }),
      prisma.agent.count({
        where: { userId }
      }),
      prisma.call.aggregate({
        where: {
          userId,
          startedAt: { gte: startOfMonth }
        },
        _sum: { duration: true }
      })
    ]);

    const usage = {
      calls: callCount,
      agents: agentCount,
      minutes: Math.floor((totalMinutes._sum.duration || 0) / 60),
      period: {
        start: startOfMonth,
        end: new Date(now.getFullYear(), now.getMonth() + 1, 0)
      }
    };

    res.json(usage);
  } catch (error) {
    logger.error('Get usage error', { error: error.message });
    res.status(500).json({ error: 'Failed to fetch usage' });
  }
});

// Cancel subscription
router.post('/cancel', authenticate, async (req, res) => {
  try {
    const userId = req.user.id;

    // TODO: Cancel subscription with Razorpay
    // TODO: Update database

    logger.info('Subscription cancelled', { userId });

    res.json({
      success: true,
      message: 'Subscription cancelled successfully'
    });
  } catch (error) {
    logger.error('Cancel subscription error', { error: error.message });
    res.status(500).json({ error: 'Failed to cancel subscription' });
  }
});

// Get billing history
router.get('/history', authenticate, async (req, res) => {
  try {
    const userId = req.user.id;

    // TODO: Get actual billing history from database
    // For now, return empty array
    const history = [];

    res.json(history);
  } catch (error) {
    logger.error('Get billing history error', { error: error.message });
    res.status(500).json({ error: 'Failed to fetch billing history' });
  }
});

export default router;