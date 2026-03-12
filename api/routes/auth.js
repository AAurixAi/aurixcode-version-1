import express from 'express';
import { body, validationResult } from 'express-validator';
import { AuthService } from '../services/authService.js';
import { authLimiter } from '../middleware/rateLimiter.js';
import { authenticate } from '../middleware/auth.js';
import logger from '../config/logger.js';

const router = express.Router();

// Register
router.post(
  '/register',
  authLimiter,
  [
    body('email').isEmail().normalizeEmail(),
    body('password').isLength({ min: 6 }),
    body('name').trim().notEmpty(),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const result = await AuthService.register(req.body);
      
      logger.info('User registered', { userId: result.user.id, email: result.user.email });
      
      res.status(201).json(result);
    } catch (error) {
      logger.error('Registration error', { error: error.message });
      res.status(400).json({ error: error.message });
    }
  }
);

// Login
router.post(
  '/login',
  authLimiter,
  [
    body('email').isEmail().normalizeEmail(),
    body('password').notEmpty(),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const result = await AuthService.login(req.body);
      
      logger.info('User logged in', { userId: result.user.id, email: result.user.email });
      
      res.json(result);
    } catch (error) {
      logger.error('Login error', { error: error.message });
      res.status(401).json({ error: error.message });
    }
  }
);

// Get current user
router.get('/me', authenticate, async (req, res) => {
  res.json({ user: req.user });
});

// Change password
router.post(
  '/change-password',
  authenticate,
  [
    body('oldPassword').notEmpty(),
    body('newPassword').isLength({ min: 6 }),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      await AuthService.changePassword(
        req.user.id,
        req.body.oldPassword,
        req.body.newPassword
      );

      logger.info('Password changed', { userId: req.user.id });
      
      res.json({ success: true });
    } catch (error) {
      logger.error('Password change error', { error: error.message });
      res.status(400).json({ error: error.message });
    }
  }
);

export default router;
