import prisma from '../config/database.js';
import logger from '../config/logger.js';
import fetch from 'node-fetch';
import nodemailer from 'nodemailer';
import { Resend } from 'resend';
import { GmailOAuthService } from './gmailOAuthService.js';

export class AutomationService {
  /**
   * Execute automations for a given trigger
   * @param {string} trigger - The trigger type (e.g., 'call_ended')
   * @param {object} data - The data to pass to the automation
   */
  async executeTrigger(trigger, data) {
    try {
      // Find all enabled automations for this trigger
      const automations = await prisma.automation.findMany({
        where: {
          trigger,
          enabled: true,
          userId: data.userId,
        },
      });

      logger.info('Executing automations', { 
        trigger, 
        count: automations.length,
        userId: data.userId 
      });

      // Execute each automation
      const results = await Promise.allSettled(
        automations.map(automation => this.executeAutomation(automation, data))
      );

      return results;
    } catch (error) {
      logger.error('Execute trigger error', { error: error.message, trigger });
      throw error;
    }
  }

  /**
   * Execute a single automation
   */
  async executeAutomation(automation, data) {
    const executionId = await this.createExecution(automation.id, data);

    try {
      let result;

      switch (automation.action) {
        case 'webhook':
          result = await this.executeWebhook(automation.config, data);
          break;
        case 'email':
          result = await this.executeEmail(automation.config, data, data.userId);
          break;
        case 'sms':
          result = await this.executeSMS(automation.config, data);
          break;
        case 'create_calendar':
          result = await this.executeCalendar(automation.config, data);
          break;
        case 'save_to_db':
          result = await this.executeSaveToDb(automation.config, data);
          break;
        case 'create_lead':
          result = await this.executeCreateLead(automation.config, data);
          break;
        default:
          throw new Error(`Unknown action: ${automation.action}`);
      }

      await this.completeExecution(executionId, 'COMPLETED', result);
      
      logger.info('Automation executed successfully', {
        automationId: automation.id,
        action: automation.action,
      });

      return result;
    } catch (error) {
      await this.completeExecution(executionId, 'FAILED', null, error.message);
      
      logger.error('Automation execution failed', {
        automationId: automation.id,
        action: automation.action,
        error: error.message,
      });

      throw error;
    }
  }

  /**
   * Create an execution record
   */
  async createExecution(automationId, input) {
    const execution = await prisma.automationExecution.create({
      data: {
        automationId,
        status: 'RUNNING',
        input,
      },
    });

    return execution.id;
  }

  /**
   * Complete an execution record
   */
  async completeExecution(executionId, status, output = null, error = null) {
    await prisma.automationExecution.update({
      where: { id: executionId },
      data: {
        status,
        output,
        error,
        completedAt: new Date(),
      },
    });
  }

  /**
   * Execute webhook action
   */
  async executeWebhook(config, data) {
    const url = config.url;
    const method = config.method || 'POST';

    const response = await fetch(url, {
      method,
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': 'AURIX-AI-Automation/1.0',
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      throw new Error(`Webhook failed: ${response.status} ${response.statusText}`);
    }

    const result = await response.text();
    return { status: response.status, body: result };
  }

  /**
   * Execute email action
   */
  async executeEmail(config, data, userId) {
    // Replace variables in subject and template
    const subject = this.replaceVariables(config.subject, data);
    const body = this.replaceVariables(config.template || '', data);

    // Priority 1: Try user's Gmail OAuth if connected
    try {
      const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { gmailConnected: true },
      });

      if (user && user.gmailConnected) {
        logger.info('Attempting Gmail OAuth email', {
          userId,
          to: config.to,
          subject,
        });

        const result = await GmailOAuthService.sendEmail(userId, {
          to: config.to,
          subject: subject,
          html: `<div style="font-family: Arial, sans-serif; padding: 20px;">
            <h2 style="color: #f97316;">AURIX AI Notification</h2>
            <p>${body.replace(/\n/g, '<br>')}</p>
            <hr style="margin: 20px 0; border: none; border-top: 1px solid #ddd;">
            <p style="color: #666; font-size: 12px;">This is an automated message from AURIX AI</p>
          </div>`,
        });

        return {
          to: config.to,
          subject,
          body,
          sent: true,
          messageId: result.messageId,
          note: 'Email sent via Gmail OAuth',
        };
      }
    } catch (error) {
      logger.warn('Gmail OAuth email failed, falling back to SMTP/Resend', {
        userId,
        error: error.message,
      });
      // Fall through to SMTP/Resend
    }

    // Priority 2: Try SMTP (Gmail App Password)
    if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
      try {
        // Create transporter
        const transporter = nodemailer.createTransport({
          host: process.env.SMTP_HOST,
          port: parseInt(process.env.SMTP_PORT || '587'),
          secure: false,
          auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS,
          },
        });

        // Send email
        const info = await transporter.sendMail({
          from: `"${process.env.SMTP_FROM_NAME || 'AURIX AI'}" <${process.env.SMTP_FROM_EMAIL || process.env.SMTP_USER}>`,
          to: config.to,
          subject: subject,
          text: body,
          html: `<div style="font-family: Arial, sans-serif; padding: 20px;">
            <h2 style="color: #f97316;">AURIX AI Notification</h2>
            <p>${body.replace(/\n/g, '<br>')}</p>
            <hr style="margin: 20px 0; border: none; border-top: 1px solid #ddd;">
            <p style="color: #666; font-size: 12px;">This is an automated message from AURIX AI</p>
          </div>`,
        });

        logger.info('Email sent via SMTP', {
          to: config.to,
          subject,
          messageId: info.messageId,
        });

        return {
          to: config.to,
          subject,
          body,
          sent: true,
          messageId: info.messageId,
          note: 'Email sent successfully via Gmail SMTP',
        };
      } catch (error) {
        logger.error('SMTP email failed', {
          error: error.message,
          to: config.to,
        });
        // Fall through to Resend
      }
    }

    // Fall back to Resend if SMTP fails
    if (process.env.RESEND_API_KEY) {
      try {
        const resend = new Resend(process.env.RESEND_API_KEY);
        
        logger.info('Attempting Resend email', {
          to: config.to,
          subject,
        });
        
        const result = await resend.emails.send({
          from: 'AURIX AI <onboarding@resend.dev>', // Resend's test domain
          to: config.to,
          subject: subject,
          html: `<div style="font-family: Arial, sans-serif; padding: 20px;">
            <h2 style="color: #f97316;">AURIX AI Notification</h2>
            <p>${body.replace(/\n/g, '<br>')}</p>
            <hr style="margin: 20px 0; border: none; border-top: 1px solid #ddd;">
            <p style="color: #666; font-size: 12px;">This is an automated message from AURIX AI</p>
          </div>`,
        });

        logger.info('Resend API Response', {
          to: config.to,
          subject,
          fullResponse: JSON.stringify(result),
          hasData: !!result.data,
          hasError: !!result.error,
          id: result.data?.id,
          error: result.error,
        });

        // Check if Resend returned an error
        if (result.error) {
          throw new Error(`Resend API error: ${JSON.stringify(result.error)}`);
        }

        return {
          to: config.to,
          subject,
          body,
          sent: true,
          messageId: result.data?.id,
          note: 'Email sent via Resend (may take 1-2 min, check spam folder)',
        };
      } catch (error) {
        logger.error('Resend email failed', {
          error: error.message,
          stack: error.stack,
          to: config.to,
        });
        throw error;
      }
    }

    // No email service configured
    logger.warn('No email service configured', {
      to: config.to,
      subject,
    });
    
    return {
      to: config.to,
      subject,
      body,
      sent: false,
      note: 'Email service not configured - add SMTP_HOST/USER/PASS or RESEND_API_KEY to .env',
    };
  }

  /**
   * Execute SMS action
   */
  async executeSMS(config, data) {
    const message = this.replaceVariables(config.message, data);

    logger.info('SMS would be sent', {
      to: config.to,
      message,
    });

    // TODO: Integrate with Twilio or other SMS service
    return {
      to: config.to,
      message,
      sent: false,
      note: 'SMS service not configured - logged only',
    };
  }

  /**
   * Execute calendar event creation
   */
  async executeCalendar(config, data) {
    logger.info('Calendar event would be created', {
      calendarId: config.calendarId || 'primary',
      duration: config.duration || 30,
      data,
    });

    // TODO: Integrate with Google Calendar API
    return {
      calendarId: config.calendarId || 'primary',
      duration: config.duration || 30,
      created: false,
      note: 'Calendar service not configured - logged only',
    };
  }

  /**
   * Execute save to database
   */
  async executeSaveToDb(config, data) {
    // Data is already saved via the call service
    // This is just for logging/confirmation
    logger.info('Data saved to database', { data });
    
    return {
      saved: true,
      note: 'Call data already persisted in database',
    };
  }

  /**
   * Execute create CRM lead
   */
  async executeCreateLead(config, data) {
    logger.info('CRM lead would be created', { data });

    // TODO: Integrate with CRM (HubSpot, Salesforce, etc.)
    return {
      created: false,
      note: 'CRM service not configured - logged only',
    };
  }

  /**
   * Replace variables in template strings
   */
  replaceVariables(template, data) {
    if (!template) return '';

    return template
      .replace(/\{\{callerPhone\}\}/g, data.callerPhone || 'Unknown')
      .replace(/\{\{agentName\}\}/g, data.agentName || 'Unknown')
      .replace(/\{\{duration\}\}/g, data.duration || 0)
      .replace(/\{\{status\}\}/g, data.status || 'Unknown')
      .replace(/\{\{appointmentTime\}\}/g, data.appointmentTime || 'TBD');
  }
}

export default new AutomationService();
