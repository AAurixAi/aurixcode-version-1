import twilio from 'twilio';
import logger from '../config/logger.js';

export class TwilioService {
  constructor() {
    this.accountSid = process.env.TWILIO_ACCOUNT_SID;
    this.authToken = process.env.TWILIO_AUTH_TOKEN;
    this.phoneNumber = process.env.TWILIO_PHONE_NUMBER;
    
    if (this.accountSid && this.authToken) {
      this.client = twilio(this.accountSid, this.authToken);
      logger.info('✅ Twilio service initialized');
    } else {
      logger.warn('⚠️  Twilio credentials not found - phone features disabled');
    }
  }

  // Get available phone numbers
  async getAvailableNumbers(countryCode = 'US') {
    if (!this.client) {
      throw new Error('Twilio not configured');
    }

    try {
      const numbers = await this.client.availablePhoneNumbers(countryCode)
        .local
        .list({ limit: 10 });
      
      return numbers.map(num => ({
        phoneNumber: num.phoneNumber,
        friendlyName: num.friendlyName,
        locality: num.locality,
        region: num.region,
      }));
    } catch (error) {
      logger.error('Failed to get available numbers', { error: error.message });
      throw error;
    }
  }

  // Purchase a phone number
  async purchaseNumber(phoneNumber) {
    if (!this.client) {
      throw new Error('Twilio not configured');
    }

    try {
      const number = await this.client.incomingPhoneNumbers.create({
        phoneNumber: phoneNumber,
        voiceUrl: `${process.env.FRONTEND_URL || 'http://localhost:3001'}/api/twilio/voice`,
        voiceMethod: 'POST',
      });
      
      logger.info('Phone number purchased', { phoneNumber: number.phoneNumber });
      return number;
    } catch (error) {
      logger.error('Failed to purchase number', { error: error.message });
      throw error;
    }
  }

  // Make an outbound call
  async makeCall(to, agentId) {
    if (!this.client) {
      throw new Error('Twilio not configured');
    }

    if (!this.phoneNumber) {
      throw new Error('Twilio phone number not configured');
    }

    try {
      // MUST use ngrok URL - Twilio needs public URL to reach your backend
      const baseUrl = process.env.NGROK_URL;
      
      if (!baseUrl || baseUrl.includes('localhost')) {
        throw new Error('NGROK_URL must be set in .env file with your ngrok public URL (e.g., https://abc123.ngrok.io)');
      }
      
      logger.info('Making outbound call', { to, agentId, webhookUrl: `${baseUrl}/api/twilio/voice` });
      
      const call = await this.client.calls.create({
        to: to,
        from: this.phoneNumber,
        url: `${baseUrl}/api/twilio/voice?agentId=${agentId}`,
        method: 'POST',
        statusCallback: `${baseUrl}/api/twilio/status`,
        statusCallbackMethod: 'POST',
      });
      
      logger.info('Outbound call initiated', { callSid: call.sid, to, agentId });
      return call;
    } catch (error) {
      logger.error('Failed to make call', { error: error.message, to });
      throw error;
    }
  }

  // Generate TwiML for voice response
  generateTwiML(text, nextAction = null) {
    const VoiceResponse = twilio.twiml.VoiceResponse;
    const response = new VoiceResponse();
    
    if (text) {
      response.say({ voice: 'Polly.Aditi' }, text);
    }
    
    if (nextAction) {
      response.redirect(nextAction);
    } else {
      response.hangup();
    }
    
    return response.toString();
  }

  // Generate TwiML for gathering speech input
  generateGatherTwiML(prompt, actionUrl) {
    const VoiceResponse = twilio.twiml.VoiceResponse;
    const response = new VoiceResponse();
    
    const gather = response.gather({
      input: 'speech',
      action: actionUrl,
      method: 'POST',
      speechTimeout: 'auto',
      language: 'en-IN',
    });
    
    gather.say({ voice: 'Polly.Aditi' }, prompt);
    
    // If no input, repeat
    response.redirect(actionUrl);
    
    return response.toString();
  }

  // Send verification code to phone number
  async sendVerificationCode(phoneNumber) {
    if (!this.client) {
      throw new Error('Twilio not configured');
    }

    try {
      // Use Twilio's Verify API (better than validation requests)
      // Note: This requires Twilio Verify service to be set up
      // For trial accounts, we'll use the validation request API
      
      const validation = await this.client.validationRequests.create({
        phoneNumber: phoneNumber,
        friendlyName: 'AURIX AI Voice Agent'
      });
      
      logger.info('Verification code sent', { phoneNumber, validationSid: validation.sid });
      return { 
        success: true, 
        message: 'Verification code sent. Check your phone!',
        validationSid: validation.sid 
      };
    } catch (error) {
      logger.error('Failed to send verification', { error: error.message, phoneNumber });
      throw new Error(`Failed to send verification: ${error.message}`);
    }
  }

  // Check verification code
  async checkVerificationCode(phoneNumber, code) {
    if (!this.client) {
      throw new Error('Twilio not configured');
    }

    try {
      // For trial accounts, we need to use the validation request with the code
      // The code is sent via call/SMS and user enters it
      
      // Create a validation request with the code
      const validation = await this.client.validationRequests.create({
        phoneNumber: phoneNumber,
        validationCode: code
      });
      
      logger.info('Phone number verified', { phoneNumber, validationSid: validation.sid });
      return { 
        success: true, 
        message: 'Phone number verified successfully!' 
      };
    } catch (error) {
      logger.error('Verification failed', { error: error.message, phoneNumber });
      
      // Check if it's an invalid code error
      if (error.message.includes('code') || error.message.includes('invalid')) {
        throw new Error('Invalid verification code. Please try again.');
      }
      
      throw new Error(`Verification failed: ${error.message}`);
    }
  }
}

export default new TwilioService();
