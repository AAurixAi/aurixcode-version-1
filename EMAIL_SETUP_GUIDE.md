# Email Setup Guide - AURIX AI

## Current Status
✅ Resend API configured (backup)
✅ Gmail SMTP configured (primary)
⚠️ Emails may be going to SPAM folder

## Why You're Not Receiving Emails

### Issue 1: Gmail App Password May Be Invalid
The app password `dfnhzeoufdieihzw` might not be correct. Here's how to fix:

1. **Check if 2-Step Verification is enabled**:
   - Go to: https://myaccount.google.com/security
   - Look for "2-Step Verification" - it should say "On"
   - If it says "Off", click it and enable it (you'll need your phone)

2. **Generate a NEW App Password**:
   - Go to: https://myaccount.google.com/apppasswords
   - Or: Google Account → Security → 2-Step Verification → App passwords
   - Select "Mail" and "Windows Computer"
   - Click "Generate"
   - Copy the 16-character password (looks like: `abcd efgh ijkl mnop`)
   - **Remove all spaces**: `abcdefghijklmnop`

3. **Update .env file**:
   ```
   SMTP_PASS=your-new-16-char-password-no-spaces
   ```

4. **Restart backend**:
   ```bash
   # Stop current server (Ctrl+C)
   # Then start again:
   cd maahi-ai-platform-main
   node api/server.js
   ```

### Issue 2: Emails Going to Spam

**Check your SPAM folder** at pawansrikumar.in@gmail.com:
- Resend's test domain (`onboarding@resend.dev`) often triggers spam filters
- Gmail SMTP sends from your real email (zengo12@gmail.com) which is better

**To fix permanently**:
1. When you find the email in spam, click "Not Spam"
2. Add zengo12@gmail.com to your contacts
3. This trains Gmail to trust future emails

## Testing Steps

1. **Restart backend server** (if you updated .env)
2. Go to **Automations page** in AURIX AI
3. Click **Test** button on any email automation
4. Check **both inbox AND spam folder** at pawansrikumar.in@gmail.com
5. Look for email from "AURIX AI <zengo12@gmail.com>"

## Current Configuration

Your .env has both services configured:

```env
# Primary: Gmail SMTP (sends from your real email)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=zengo12@gmail.com
SMTP_PASS=dfnhzeoufdieihzw  # ← Verify this is correct
SMTP_FROM_NAME=AURIX AI
SMTP_FROM_EMAIL=zengo12@gmail.com

# Backup: Resend API (if Gmail fails)
RESEND_API_KEY=re_Sdkcoc2p_EBqNbKN4CQYxU9YR8nKjjvAd
```

The system now tries Gmail first, then Resend as backup.

## Alternative: Use Resend with Your Domain (Best Solution)

For production, verify your own domain with Resend:

1. **Add your domain** at https://resend.com/domains
2. **Add DNS records** (Resend will show you what to add)
3. **Update code** to send from your domain:
   ```javascript
   from: 'AURIX AI <notifications@yourdomain.com>'
   ```

This gives you:
- ✅ Better deliverability (no spam)
- ✅ Professional appearance
- ✅ Higher sending limits
- ✅ Free for 3,000 emails/month

## Troubleshooting

### If Gmail SMTP fails:
Check backend logs for error message:
```bash
# Look for lines like:
# "SMTP email failed"
# "Invalid login: 535-5.7.8"
```

Common fixes:
- Regenerate app password
- Make sure 2FA is enabled
- Remove spaces from app password
- Use your actual Gmail password if "Less secure apps" is enabled

### If Resend fails:
- Check API key is correct: `re_Sdkcoc2p_EBqNbKN4CQYxU9YR8nKjjvAd`
- Verify at: https://resend.com/api-keys
- Check if you hit the free tier limit (100 emails/day)

### If both fail:
Use webhook testing instead:
1. Go to: https://webhook.site
2. Copy your unique URL
3. Create automation with "Send Webhook" action
4. Test it - you'll see the data instantly!

## Next Steps

1. ✅ Check SPAM folder at pawansrikumar.in@gmail.com
2. ⚠️ If no email, regenerate Gmail app password
3. ⚠️ Restart backend after updating .env
4. ✅ Test again
5. 🎯 For production: Verify your domain with Resend

## Support

If still not working:
1. Check backend logs: `maahi-ai-platform-main/logs/combined.log`
2. Look for "Email sent via" messages
3. Share the error message for help
