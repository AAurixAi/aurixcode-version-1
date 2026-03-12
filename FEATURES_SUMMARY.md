# AURIX AI Platform - Features Summary

## ✅ Completed Features

### 1. Backend Infrastructure
- Express.js server on port 3001
- PostgreSQL database (aurix_ai)
- Prisma ORM with migrations
- JWT authentication
- Redis for caching (optional)
- Winston logging
- Rate limiting
- Bull job queues

### 2. Authentication System
- User registration
- User login with JWT tokens
- Token stored in localStorage
- Protected routes
- Session management

### 3. Agent Management
- Create voice agents with:
  - Name
  - Voice model (Nova, Aria, Echo, Onyx, Shimmer)
  - Language (English US/GB/India, Hindi, Tamil, Telugu, etc.)
  - System prompt
  - Greeting message
  - Temperature (0-1)
  - Max tokens (50-500)
- View all agents
- Toggle agent status (Active/Inactive)
- Delete agents
- Configure agent details

### 4. Dashboard Analytics
- Real-time metrics (updates every 10 seconds):
  - Total calls
  - Active calls
  - Total agents
  - Active agents
  - Total minutes
  - Estimated cost (₹1.75/min)
  - Completion rate
  - Average duration
  - Cost per call
- API endpoints:
  - `/api/analytics/dashboard`
  - `/api/analytics/calls-over-time`
  - `/api/analytics/agent-performance`

### 5. Test Call Features

#### Text Chat (Working)
- Chat interface with agent
- Send messages and get AI responses
- Uses OpenRouter API
- Conversation history maintained
- Access via: Agents page → Three dots → "Text Chat"

#### Voice Call (Implemented but needs testing)
- Browser-based speech recognition
- Text-to-speech responses
- Audio level visualization
- Continuous listening mode
- Manual text input fallback
- Access via: Agents page → Three dots → "Voice Call"

### 6. Branding
- Rebranded from "Maahi AI" to "AURIX AI"
- Custom logo (aurixlogo.jpeg)
- Updated across all pages
- Updated in backend system prompts

## 🔧 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user

### Agents
- `GET /api/agents` - Get all agents
- `POST /api/agents` - Create agent
- `GET /api/agents/:id` - Get agent by ID
- `PUT /api/agents/:id` - Update agent
- `PATCH /api/agents/:id` - Partial update agent
- `DELETE /api/agents/:id` - Delete agent
- `POST /api/agents/test-call` - Test call with agent

### Analytics
- `GET /api/analytics/dashboard` - Dashboard stats
- `GET /api/analytics/calls-over-time` - Call trends
- `GET /api/analytics/agent-performance` - Agent metrics

## 📁 Key Files

### Frontend
- `src/pages/Agents.tsx` - Agent management page
- `src/pages/Dashboard.tsx` - Analytics dashboard
- `src/pages/Login.tsx` - Login page
- `src/pages/Register.tsx` - Registration page
- `src/lib/api.ts` - API client

### Backend
- `api/server.js` - Main server file
- `api/routes/agents.js` - Agent routes
- `api/routes/auth.js` - Auth routes
- `api/routes/analytics.js` - Analytics routes
- `api/services/agentService.js` - Agent business logic
- `api/services/llmService.js` - LLM integration
- `prisma/schema.prisma` - Database schema

## 🗄️ Database Schema

### User
- id, email, password, name, role, organizationId

### Agent
- id, name, voiceModel, language, systemPrompt, greeting
- temperature, maxTokens, status, totalCalls
- userId, organizationId

### Call
- id, agentId, userId, callerPhone, status, duration
- transcript, cost, startedAt, endedAt

### Organization
- id, name, plan, credits

## 🚀 How to Run

### Start Backend
```bash
cd "C:\Users\Pawan Sri Kumar\Downloads\maahi-ai-platform-main\maahi-ai-platform-main"
npm run server:dev
```

### Start Frontend
```bash
cd "C:\Users\Pawan Sri Kumar\Downloads\maahi-ai-platform-main\maahi-ai-platform-main"
npm run dev
```

### Access
- Frontend: http://localhost:8080
- Backend: http://localhost:3001

## 🔑 Environment Variables

Required in `.env`:
```
DATABASE_URL="postgresql://postgres:Pawan@121@localhost:5432/aurix_ai"
JWT_SECRET="your-secret-key"
OPENROUTER_API_KEY="sk-or-v1-..."
PORT=3001
NODE_ENV=development
FRONTEND_URL=http://localhost:8080
```

Optional (for premium voice):
```
DEEPGRAM_API_KEY="your-key"
ELEVENLABS_API_KEY="your-key"
```

## ❌ Known Issues

### Agent Display Issue
- Agents are created successfully (shows in Total Agents count)
- Agent cards not displaying on Agents page
- Possible causes:
  1. Frontend not fetching agents properly
  2. Data format mismatch
  3. Browser cache issue
  4. Token expiration

### Troubleshooting Steps
1. Open browser console (F12)
2. Check for error messages
3. Look for "Agents fetched:" log
4. Click refresh button (circular arrow)
5. Check if backend is running
6. Verify auth token in localStorage

## 📝 Next Steps

1. Fix agent display issue
2. Test voice call feature thoroughly
3. Add edit agent functionality
4. Implement real phone call integration
5. Add billing/credits system
6. Deploy to production

## 💰 Pricing Model

Target: ₹1.5-2 per minute for voice calls

Cost breakdown:
- Speech-to-Text (Deepgram): ~₹0.30/min
- LLM (OpenRouter): ~₹0.50/min
- Text-to-Speech (ElevenLabs): ~₹0.70/min
- Total cost: ~₹1.50/min
- Selling price: ₹2/min
- Profit margin: ₹0.50/min (25%)

## 🆓 Free Features

- Browser-based speech recognition (Web Speech API)
- Browser-based text-to-speech
- Text chat with agents
- Dashboard analytics
- Agent management

---

**Last Updated**: March 7, 2026
**Status**: Core features complete, debugging agent display issue
