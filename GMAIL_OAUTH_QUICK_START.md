# Gmail OAuth - Quick Start Guide

## 🚀 Quick Setup (5 minutes)

### Step 1: Create Google Cloud Project

1. Go to https://console.cloud.google.com/
2. Click "Select a project" → "New Project"
3. Name: "AURIX AI" → Click "Create"

### Step 2: Enable Gmail API

1. In the search bar, type "Gmail API"
2. Click "Gmail API" → Click "Enable"

### Step 3: Configure OAuth Consent

1. Go to "APIs & Services" → "OAuth consent screen"
2. Select "External" → Click "Create"
3. Fill in:
   - App name: `AURIX AI`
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
   ```
   http://localhost:3001/api/gmail/callback
   ```
6. Click "Create"
7. **COPY** the Client ID and Client Secret

### Step 5: Update .env File

Open `maahi-ai-platform-main/.env` and add:

```env
GOOGLE_CLIENT_ID=your_client_id_here.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your_client_secret_here
GOOGLE_REDIRECT_URI=http://localhost:3001/api/gmail/callback
```

### Step 6: Restart Server

```bash
# Stop server (Ctrl+C if running)
cd maahi-ai-platform-main
node api/server.js
```

### Step 7: Test It!

1. Open http://localhost:8080/settings
2. Click "Connect Gmail" button
3. Sign in with Google
4. Click "Allow"
5. You'll be redirected back to Settings
6. Enter a test email and click "Send Test"
7. Check your inbox!

## ✅ Done!

Your users can now connect their Gmail accounts and send emails from automations!

## 🔧 Troubleshooting

**"Access blocked: This app's request is invalid"**
- Make sure redirect URI matches exactly: `http://localhost:3001/api/gmail/callback`
- Check Gmail API is enabled

**"This app isn't verified"**
- Click "Advanced" → "Go to AURIX AI (unsafe)"
- This is normal for testing

**"Invalid grant"**
- Token expired - disconnect and reconnect Gmail

## 📧 How Users Will Use It

1. User goes to Settings → Gmail tab
2. Clicks "Connect Gmail"
3. Authorizes with Google
4. Creates automation with email action
5. Emails send from their Gmail automatically!

## 🎯 Next Steps

- For production: Add your production domain to redirect URIs
- For more than 500 emails/day: Use Google Workspace
- For verification: Submit app for Google verification
