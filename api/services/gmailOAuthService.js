import { google } from 'googleapis';
import prisma from '../config/database.js';
import logger from '../config/logger.js';

export class GmailOAuthService {
  static async getOAuth2Client(userId) {
    // Get user's Google OAuth credentials
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        googleClientId: true,
        googleClientSecret: true,
      },
    });

    if (!user || !user.googleClientId || !user.googleClientSecret) {
      throw new Error('Google OAuth credentials not configured. Please add your Client ID and Secret in Settings.');
    }

    // Backend API callback URL
    const backendUrl = process.env.BACKEND_URL || 'http://localhost:3001';
    
    return new google.auth.OAuth2(
      user.googleClientId,
      user.googleClientSecret,
      `${backendUrl}/api/gmail/callback`
    );
  }

  /**
   * Save user's Google OAuth credentials
   */
  static async saveCredentials(userId, clientId, clientSecret) {
    await prisma.user.update({
      where: { id: userId },
      data: {
        googleClientId: clientId,
        googleClientSecret: clientSecret,
      },
    });

    logger.info('Google OAuth credentials saved', { userId });
  }

  /**
   * Generate OAuth URL for user to authorize
   */
  static async getAuthUrl(userId) {
    const oauth2Client = await this.getOAuth2Client(userId);
    
    const scopes = [
      'https://www.googleapis.com/auth/gmail.send',
      'https://www.googleapis.com/auth/userinfo.email',
    ];

    const url = oauth2Client.generateAuthUrl({
      access_type: 'offline',
      scope: scopes,
      state: userId, // Pass userId to identify user after callback
      prompt: 'consent', // Force consent screen to get refresh token
    });

    return url;
  }

  /**
   * Exchange authorization code for tokens
   */
  static async handleCallback(code, userId) {
    try {
      const oauth2Client = await this.getOAuth2Client(userId);
      
      // Exchange code for tokens
      const { tokens } = await oauth2Client.getToken(code);
      
      // Get user's Gmail address
      oauth2Client.setCredentials(tokens);
      const oauth2 = google.oauth2({ version: 'v2', auth: oauth2Client });
      const userInfo = await oauth2.userinfo.get();
      
      // Save tokens to database
      await prisma.user.update({
        where: { id: userId },
        data: {
          gmailConnected: true,
          gmailEmail: userInfo.data.email,
          gmailAccessToken: tokens.access_token,
          gmailRefreshToken: tokens.refresh_token,
          gmailTokenExpiry: tokens.expiry_date ? new Date(tokens.expiry_date) : null,
        },
      });

      logger.info('Gmail OAuth connected', {
        userId,
        email: userInfo.data.email,
      });

      return {
        success: true,
        email: userInfo.data.email,
      };
    } catch (error) {
      logger.error('Gmail OAuth callback failed', {
        userId,
        error: error.message,
      });
      throw error;
    }
  }

  /**
   * Disconnect Gmail
   */
  static async disconnect(userId) {
    await prisma.user.update({
      where: { id: userId },
      data: {
        gmailConnected: false,
        gmailEmail: null,
        gmailAccessToken: null,
        gmailRefreshToken: null,
        gmailTokenExpiry: null,
      },
    });

    logger.info('Gmail OAuth disconnected', { userId });
  }

  /**
   * Get valid access token (refresh if expired)
   */
  static async getValidAccessToken(userId) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        gmailConnected: true,
        gmailAccessToken: true,
        gmailRefreshToken: true,
        gmailTokenExpiry: true,
      },
    });

    if (!user || !user.gmailConnected) {
      throw new Error('Gmail not connected');
    }

    const oauth2Client = await this.getOAuth2Client(userId);
    oauth2Client.setCredentials({
      access_token: user.gmailAccessToken,
      refresh_token: user.gmailRefreshToken,
    });

    // Check if token is expired or about to expire (within 5 minutes)
    const now = new Date();
    const expiryBuffer = new Date(now.getTime() + 5 * 60 * 1000);
    
    if (!user.gmailTokenExpiry || user.gmailTokenExpiry < expiryBuffer) {
      // Refresh token
      try {
        const { credentials } = await oauth2Client.refreshAccessToken();
        
        // Update database with new token
        await prisma.user.update({
          where: { id: userId },
          data: {
            gmailAccessToken: credentials.access_token,
            gmailTokenExpiry: credentials.expiry_date ? new Date(credentials.expiry_date) : null,
          },
        });

        logger.info('Gmail access token refreshed', { userId });
        
        return credentials.access_token;
      } catch (error) {
        logger.error('Failed to refresh Gmail token', {
          userId,
          error: error.message,
        });
        throw new Error('Failed to refresh Gmail token. Please reconnect your Gmail account.');
      }
    }

    return user.gmailAccessToken;
  }

  /**
   * Send email using user's Gmail OAuth
   */
  static async sendEmail(userId, { to, subject, body, html }) {
    try {
      const accessToken = await this.getValidAccessToken(userId);
      
      const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { gmailEmail: true, name: true },
      });

      const oauth2Client = await this.getOAuth2Client(userId);
      oauth2Client.setCredentials({ access_token: accessToken });

      const gmail = google.gmail({ version: 'v1', auth: oauth2Client });

      // Create email message
      const message = [
        `From: "${user.name || 'AURIX AI'}" <${user.gmailEmail}>`,
        `To: ${to}`,
        `Subject: ${subject}`,
        'MIME-Version: 1.0',
        'Content-Type: text/html; charset=utf-8',
        '',
        html || body,
      ].join('\n');

      const encodedMessage = Buffer.from(message)
        .toString('base64')
        .replace(/\+/g, '-')
        .replace(/\//g, '_')
        .replace(/=+$/, '');

      const result = await gmail.users.messages.send({
        userId: 'me',
        requestBody: {
          raw: encodedMessage,
        },
      });

      logger.info('Email sent via Gmail OAuth', {
        userId,
        to,
        subject,
        messageId: result.data.id,
      });

      return {
        success: true,
        messageId: result.data.id,
      };
    } catch (error) {
      logger.error('Failed to send email via Gmail OAuth', {
        userId,
        to,
        error: error.message,
      });
      throw error;
    }
  }
}
