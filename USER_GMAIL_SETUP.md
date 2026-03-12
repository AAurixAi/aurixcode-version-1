# User Gmail Setup Guide

## For End Users: How to Connect Gmail

### Step 1: Create Google Cloud Project (5 minutes)

1. Go to https://console.cloud.google.com/
2. Click "Select a project" → "New Project"
3. Name: "My AURIX AI" → Click "Create"
4. Wait for project creation

### Step 2: Enable Gmail API

1. In search bar, type "Gmail API"
2. Click "Gmail API" → Click "Enable"

### Step 3: Configure OAuth Consent Screen

1. Go to "APIs & Services" → "OAuth consent screen"
2. Select "External" → Click "Create"
3. Fill in:
   - App name: `My AURIX AI`
   - User support email: Your email
   - Developer contact: Your email
4. Click "Save and Continue"
5. Click "Add or Remove Scopes"
6. Search and add:
   - `https://www.googleapis.com/auth/gmail.send`
   - `https://www.googleapis.com/auth/userinfo.email`
7. Click "Update" → "Save and Continue"
8. Add test users: Add your email → "Save and Continue"

### Step 4: Create OAuth Credentials

1. Go to "APIs & Services" → "Credentials"
2. Click "Create Credentials" → "OAuth client ID"
3. Application type: "Web application"
4. Name: "AURIX AI Web"
5. Authorized redirect URIs → Click "Add URI":
   - Copy the redirect URI shown in AURIX AI Settings page
   - Example: `http://localhost:8080/settings/gmail/callback`
6. Click "Create"
7. **COPY** the Client ID and Client Secret

### Step 5: Add Credentials to AURIX AI

1. Go to AURIX AI → Settings → Gmail tab
2. Paste your Client ID
3. Paste your Client Secret
4. Click "Save Credentials"

### Step 6: Connect Gmail

1. Click "Connect Gmail" button
2. Sign in with your Google account
3. Click "Allow"
4. You'll be redirected back to Settings
5. Send a test email to verify!

## Done! 🎉

Your automations will now send emails from your Gmail account.

## Troubleshooting

**"Access blocked: This app's request is invalid"**
- Make sure redirect URI matches exactly
- Check Gmail API is enabled

**"This app isn't verified"**
- Click "Advanced" → "Go to My AURIX AI (unsafe)"
- This is normal for personal use

**"Invalid grant"**
- Token expired - disconnect and reconnect Gmail

## Benefits

- ✅ Emails send from YOUR Gmail
- ✅ No shared credentials
- ✅ Full control over your data
- ✅ 500 emails/day limit
- ✅ Secure OAuth 2.0

## For Production

- For more than 500 emails/day: Use Google Workspace
- For public use: Submit app for Google verification
