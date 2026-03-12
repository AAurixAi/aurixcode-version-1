# 📞 Twilio Phone Integration Setup

## ✅ Credentials Configuration

Your Twilio credentials should be configured in your `.env` file:
- Account SID: `[Your Twilio Account SID]`
- Auth Token: `[Your Twilio Auth Token]`

## 🎯 Next Steps:

### 1. Get a Phone Number

You need to purchase a Twilio phone number (uses your $15 free credit):

**Option A: Via Twilio Console (Easiest)**
1. Go to: https://console.twilio.com/us1/develop/phone-numbers/manage/search
2. Select country (e.g., United States)
3. Click "Search"
4. Click "Buy" on any number (~$1/month)
5. Copy the phone number (e.g., +1234567890)
6. Update `.env`: `TWILIO_PHONE_NUMBER=+1234567890`

**Option B: Via API**
```bash
# Get available numbers
curl http://localhost:3001/api/twilio/numbers/available?country=US \
  -H "Authorization: Bearer YOUR_AUTH_TOKEN"

# Purchase a number
curl -X POST http://localhost:3001/api/twilio/call \
  -H "Authorization: Bearer YOUR_AUTH_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"phoneNumber": "+1234567890"}'
```

### 2. Configure Webhook URL

Your backend needs to be publicly accessible for Twilio to call it.

**For Local Testing - Use ngrok:**
```bash
# Install ngrok: https://ngrok.com/download
# Run ngrok
ngrok http 3001

# You'll get a URL like: https://abc123.ngrok.io
# Update your Twilio number webhook:
# Voice URL: https://abc123.ngrok.io/api/twilio/voice
```

**For Production:**
- Deploy your backend to a server
- Use your domain: `https://yourdomain.com/api/twilio/voice`

### 3. Update Phone Number Webhook

1. Go to: https://console.twilio.com/us1/develop/phone-numbers/manage/incoming
2. Click on your phone number
3. Under "Voice Configuration":
   - **A CALL COMES IN**: Webhook
   - **URL**: `https://your-ngrok-url.ngrok.io/api/twilio/voice`
   - **HTTP**: POST
4. Click "Save"

### 4. Test Your Phone Agent!

**Make a Test Call:**
```bash
# Call your Twilio number from your phone
# The agent will answer and start conversation!
```

**Or Make Outbound Call via API:**
```bash
curl -X POST http://localhost:3001/api/twilio/call \
  -H "Authorization: Bearer YOUR_AUTH_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "to": "+919876543210",
    "agentId": "your-agent-id"
  }'
```

## 📊 How It Works:

1. **User calls your Twilio number** → Twilio sends webhook to `/api/twilio/voice`
2. **Agent greets user** → TwiML response with greeting
3. **User speaks** → Twilio transcribes speech
4. **AI processes** → Groq generates response (FREE!)
5. **Agent responds** → TwiML speaks AI response
6. **Loop continues** → Until user hangs up

## 💰 Costs:

- **Phone Number**: $1/month
- **Incoming Calls**: $0.0085/minute
- **Outgoing Calls**: $0.013/minute
- **Your $15 credit**: ~1,000 minutes of calls!

## 🎉 Features:

✅ Real phone calls to your AI agent
✅ Speech-to-text (Twilio built-in)
✅ Text-to-speech (Twilio Polly voices)
✅ Multi-language support
✅ Call recording & transcripts
✅ Call duration tracking
✅ Outbound calling capability

## 🔧 Troubleshooting:

**"Agent not found" error:**
- Make sure to pass `?agentId=YOUR_AGENT_ID` in webhook URL
- Example: `https://your-url.ngrok.io/api/twilio/voice?agentId=abc123`

**Webhook not receiving calls:**
- Check ngrok is running
- Verify webhook URL in Twilio console
- Check backend logs for errors

**No response from agent:**
- Check Groq API key is working
- Check backend logs for LLM errors
- Verify agent exists in database

## 📱 Add Phone Number to Agent Page:

I can add a UI where users can:
1. See their Twilio phone number
2. Make test calls
3. View call history
4. Configure agent for phone calls

Want me to add this UI?
