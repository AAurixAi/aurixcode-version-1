import express from 'express';
import { GmailOAuthService } from '../services/gmailOAuthService.js';
import { authenticate } from '../middleware/auth.js';
import logger from '../config/logger.js';
import prisma from '../config/database.js';

const router = express.Router();

/**
 * POST /api/gmail/credentials
 * Save user's Google OAuth credentials
 */
router.post('/credentials', authenticate, async (req, res) => {
  try {
    const { clientId, clientSecret } = req.body;

    logger.info('Saving Google OAuth credentials', { 
      userId: req.user.id,
      hasClientId: !!clientId,
      hasClientSecret: !!clientSecret 
    });

    if (!clientId || !clientSecret) {
      return res.status(400).json({ error: 'Client ID and Secret are required' });
    }

    await GmailOAuthService.saveCredentials(req.user.id, clientId, clientSecret);
    
    logger.info('Google OAuth credentials saved successfully', { userId: req.user.id });
    
    res.json({ 
      success: true, 
      message: 'Google OAuth credentials saved successfully' 
    });
  } catch (error) {
    logger.error('Failed to save Google OAuth credentials', { 
      userId: req.user?.id,
      error: error.message,
      stack: error.stack 
    });
    res.status(500).json({ error: error.message || 'Failed to save credentials' });
  }
});

/**
 * GET /api/gmail/auth-url
 * Get OAuth URL for user to authorize Gmail
 */
router.get('/auth-url', authenticate, async (req, res) => {
  try {
    const authUrl = await GmailOAuthService.getAuthUrl(req.user.id);
    res.json({ authUrl });
  } catch (error) {
    logger.error('Failed to generate Gmail auth URL', { error: error.message });
    res.status(500).json({ error: error.message || 'Failed to generate authorization URL' });
  }
});

/**
 * GET /api/gmail/callback
 * Handle OAuth callback from Google
 */
router.get('/callback', async (req, res) => {
  try {
    const { code, state: userId, error: oauthError } = req.query;

    logger.info('Gmail OAuth callback received', { 
      hasCode: !!code, 
      hasUserId: !!userId,
      oauthError 
    });

    if (oauthError) {
      logger.error('OAuth error from Google', { error: oauthError });
      return res.redirect(`${process.env.FRONTEND_URL}/settings?gmail=error&message=${encodeURIComponent(oauthError)}`);
    }

    if (!code || !userId) {
      logger.error('Missing code or userId in callback');
      return res.redirect(`${process.env.FRONTEND_URL}/settings?gmail=error&message=missing_params`);
    }

    const result = await GmailOAuthService.handleCallback(code, userId);
    
    logger.info('Gmail OAuth successful', { userId, email: result.email });
    
    // Redirect back to settings page with success message
    const redirectUrl = `${process.env.FRONTEND_URL || 'http://localhost:8080'}/settings?gmail=connected&email=${encodeURIComponent(result.email)}`;
    logger.info('Redirecting to', { redirectUrl });
    
    res.redirect(redirectUrl);
  } catch (error) {
    logger.error('Gmail OAuth callback failed', { 
      error: error.message,
      stack: error.stack 
    });
    res.redirect(`${process.env.FRONTEND_URL || 'http://localhost:8080'}/settings?gmail=error&message=${encodeURIComponent(error.message)}`);
  }
});

/**
 * POST /api/gmail/disconnect
 * Disconnect Gmail OAuth
 */
router.post('/disconnect', authenticate, async (req, res) => {
  try {
    await GmailOAuthService.disconnect(req.user.id);
    res.json({ success: true, message: 'Gmail disconnected successfully' });
  } catch (error) {
    logger.error('Failed to disconnect Gmail', { error: error.message });
    res.status(500).json({ error: 'Failed to disconnect Gmail' });
  }
});

/**
 * GET /api/gmail/status
 * Get Gmail connection status
 */
router.get('/status', authenticate, async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: {
        gmailConnected: true,
        gmailEmail: true,
        googleClientId: true,
      },
    });

    res.json({
      connected: user.gmailConnected,
      email: user.gmailEmail,
      hasCredentials: !!user.googleClientId,
    });
  } catch (error) {
    logger.error('Failed to get Gmail status', { error: error.message });
    res.status(500).json({ error: 'Failed to get Gmail status' });
  }
});

/**
 * POST /api/gmail/test
 * Send a test email
 */
router.post('/test', authenticate, async (req, res) => {
  try {
    const { to } = req.body;

    if (!to) {
      return res.status(400).json({ error: 'Recipient email is required' });
    }

    const result = await GmailOAuthService.sendEmail(req.user.id, {
      to,
      subject: 'Test Email from AURIX AI',
      html: `
        <div style="font-family: Arial, sans-serif; padding: 20px;">
          <h2 style="color: #f97316;">✅ Gmail Connected Successfully!</h2>
          <p>Your AURIX AI platform can now send emails using your Gmail account.</p>
          <p>This is a test email to confirm everything is working correctly.</p>
          <hr style="margin: 20px 0; border: none; border-top: 1px solid #ddd;">
          <p style="color: #666; font-size: 12px;">Sent from AURIX AI</p>
        </div>
      `,
    });

    res.json({
      success: true,
      message: 'Test email sent successfully',
      messageId: result.messageId,
    });
  } catch (error) {
    logger.error('Failed to send test email', { error: error.message });
    res.status(500).json({ error: error.message });
  }
});

export default router;
