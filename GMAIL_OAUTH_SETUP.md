# Gmail OAuth Setup Guide

This guide will help you set up Google OAuth so users can connect their Gmail accounts to send emails from automations.

## Step 1: Create Google Cloud Project

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Name it something like "AURIX AI Platform"

## Step 2: Enable Gmail API

1. In your Google Cloud project, go to **APIs & Services** > **Library**
2. Search for "Gmail API"
3. Click on it and click **Enable**

## Step 3: Configure OAuth Consent Screen

1. Go to **APIs & Services** > **OAuth consent screen**
2. Choose **External** (unless you have a Google Workspace)
3. Fill in the required fields:
   - App name: `AURIX AI`
   - User support email: Your email
   - Developer contact: Your email
4. Click **Save and Continue**
5. On the Scopes page, click **Add or Remove Scopes**
6. Add these scopes:
   - `https://www.googleapis.com/auth/gmail.send`
   - `https://www.googleapis.com/auth/userinfo.email`
7. Click **Save and Continue**
8. Add test users (your email addresses for testing)
9. Click **Save and Continue**

## Step 4: Create OAuth Credentials

1. Go to **APIs & Services** > **Credentials**
2. Click **Create Credentials** > **OAuth client ID**
3. Choose **Web application**
4. Name it "AURIX AI Web Client"
5. Add Authorized redirect URIs:
   - For development: `http://localhost:3001/api/gmail/callback`
   - For production: `https://yourdomain.com/api/gmail/callback`
6. Click **Create**
7. Copy the **Client ID** and **Client Secret**

## Step 5: Update .env File

Add these to your `.env` file:

```env
GOOGLE_CLIENT_ID=your_client_id_here
GOOGLE_CLIENT_SECRET=your_client_secret_here
GOOGLE_REDIRECT_URI=http://localhost:3001/api/gmail/callback
```

## Step 6: Restart Server

```bash
# Stop the server (Ctrl+C)
# Then restart
node api/server.js
```

## Step 7: Test Gmail OAuth

1. Go to Settings page in your app
2. Click "Connect Gmail" button
3. Authorize with your Google account
4. Send a test email

## How It Works

1. User clicks "Connect Gmail" in Settings
2. They're redirected to Google OAuth consent screen
3. After authorization, Google redirects back with a code
4. Backend exchanges code for access & refresh tokens
5. Tokens are stored securely in database
6. When sending emails, the system:
   - Uses user's Gmail OAuth (if connected)
   - Falls back to SMTP (if OAuth not connected)
   - Falls back to Resend (if SMTP not configured)

## Security Notes

- Access tokens expire after 1 hour
- Refresh tokens are used to get new access tokens automatically
- Tokens are stored encrypted in the database
- Users can disconnect Gmail anytime from Settings

## Production Deployment

For production:

1. Update `GOOGLE_REDIRECT_URI` in `.env` to your production URL
2. Add production redirect URI in Google Cloud Console
3. Submit app for verification (if sending to users outside your organization)
4. Consider using Google Workspace for better limits

## Troubleshooting

**"Access blocked: This app's request is invalid"**
- Make sure redirect URI in Google Console matches exactly
- Check that Gmail API is enabled

**"This app isn't verified"**
- For testing, click "Advanced" > "Go to AURIX AI (unsafe)"
- For production, submit for Google verification

**"Invalid grant" error**
- Refresh token expired or revoked
- User needs to reconnect Gmail

## Email Sending Limits

- Gmail OAuth: 500 emails/day for regular Gmail, 2000/day for Google Workspace
- For higher volumes, consider using SendGrid, Mailgun, or AWS SES
