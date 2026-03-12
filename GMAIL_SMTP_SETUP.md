# Gmail SMTP Setup Guide

## Current Error
`Invalid login: 535-5.7.8 Username and Password not accepted`

This means Gmail is rejecting the credentials. Here's how to fix it:

## Step-by-Step Fix:

### Option 1: Generate New App Password (Recommended)

1. **Enable 2-Step Verification First**:
   - Go to: https://myaccount.google.com/security
   - Find "2-Step Verification"
   - Click "Get Started" and follow the steps
   - You'll need your phone to verify

2. **Generate App Password**:
   - After 2FA is enabled, go back to: https://myaccount.google.com/security
   - Scroll down to "2-Step Verification"
   - Click on it
   - Scroll to bottom and click "App passwords"
   - Select "Mail" and "Windows Computer"
   - Click "Generate"
   - Copy the 16-character password (format: `xxxx xxxx xxxx xxxx`)
   - **Remove all spaces**: `xxxxxxxxxxxxxxxx`

3. **Update .env file**:
   ```
   SMTP_PASS=your-16-char-password-no-spaces
   ```

4. **Restart backend server**

### Option 2: Use "Less Secure App Access" (Not Recommended)

If you can't enable 2FA:

1. Go to: https://myaccount.google.com/lesssecureapps
2. Turn ON "Allow less secure apps"
3. Use your regular Gmail password in .env:
   ```
   SMTP_PASS=your-regular-gmail-password
   ```

**Note**: Google is phasing this out, so use App Passwords instead.

### Option 3: Use Different Email Service

If Gmail doesn't work, try:

**SendGrid (FREE 100 emails/day)**:
1. Sign up: https://sendgrid.com/
2. Get API key
3. Update code to use SendGrid API instead of SMTP

**Mailgun (FREE 5,000 emails/month)**:
1. Sign up: https://www.mailgun.com/
2. Get API key
3. Use Mailgun SMTP or API

## Testing

After fixing:
1. Restart backend: Stop and start `node api/server.js`
2. Go to Automations page
3. Click Test on email automation
4. Check inbox (and spam folder!)

## Current Configuration

Your .env file has:
```
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=zengo12@gmail.com
SMTP_PASS=dfnhzeoufdieihzw
```

Make sure:
- ✅ Email is correct: zengo12@gmail.com
- ❓ App password is valid (16 characters, no spaces)
- ❓ 2-Step Verification is enabled on Gmail account

## Alternative: Test with Webhook

While fixing email, you can test automations with webhooks:
1. Go to: https://webhook.site
2. Copy your unique URL
3. Create automation with "Send Webhook" action
4. Test it - you'll see the data instantly!

Webhooks work 100% without any configuration.
