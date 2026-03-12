# How to Check Backend Logs

## Restart Backend:
1. Stop current backend (Ctrl+C in terminal)
2. Start again: `node api/server.js`

## What to Look For:

When you speak and it transcribes, you should see:

```
🎤 Voice call stream request: { agentId: '...', message: '...', historyLength: 0 }
✅ Agent found: Agent Name openrouter/auto
🚀 Starting LLM stream...
🤖 LLM Request: { model: 'openrouter/auto', temperature: 0.7, maxTokens: 150, messageCount: 3 }
Last message: { role: 'user', content: 'Like to book an appointment...' }
📝 Chunk: Sure
📝 Chunk: ,
📝 Chunk:  I
📝 Chunk: 'd
📝 Chunk:  be
📝 Chunk:  happy
...
✅ LLM stream done. Total chunks: 25
✅ LLM stream complete. Full response length: 87
Full response: Sure, I'd be happy to help you book an appointment for college admission...
```

## If You See:

### ❌ "Empty response from LLM!"
- OpenRouter API is returning nothing
- Check if API key is valid
- Check if you have credits

### ❌ "LLM API error: 401"
- API key is invalid
- Get new key from https://openrouter.ai/

### ❌ "LLM API error: 429"
- Rate limit exceeded
- Wait a minute or upgrade plan

### ❌ "No chunks received from LLM!"
- Model is not responding
- Try different model

## Quick Fix:

If OpenRouter is not working, you can use a free model:
1. Go to https://openrouter.ai/
2. Sign up / login
3. Get a new API key
4. Update `.env` file: `OPENROUTER_API_KEY=your-new-key`
5. Restart backend

## Test OpenRouter Key:

```bash
curl https://openrouter.ai/api/v1/models \
  -H "Authorization: Bearer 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"
```

Should return list of models. If error, key is invalid.
