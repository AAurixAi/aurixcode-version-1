# AURIX AI Platform - Production Ready

## 🚀 What's New - Real-Time Production Features

This platform has been transformed from a demo into a **production-ready real-time AI voice platform** with the following capabilities:

### ✅ Real-Time Voice Communication
- **WebSocket-based** real-time bidirectional audio streaming
- **Deepgram** integration for real-time Speech-to-Text
- **ElevenLabs** integration for high-quality Text-to-Speech
- **Streaming LLM responses** with OpenRouter
- Multi-language support with language-specific voices

### ✅ Complete Backend Infrastructure
- **PostgreSQL** database with Prisma ORM
- **Redis** for caching and job queues
- **JWT authentication** with secure session management
- **Role-based access control** (User, Admin, Owner)
- **Rate limiting** and security middleware
- **Comprehensive logging** with Winston

### ✅ File Storage & Processing
- **AWS S3** integration for file uploads
- **Document processing** (PDF, DOCX, TXT)
- **Website scraping** for knowledge base
- **Background job queues** with Bull
- Automatic text extraction and chunking

### ✅ Advanced Features
- **Agent management** with custom configurations
- **Call recording** and transcription storage
- **Knowledge base** with multiple source types
- **Automation workflows** with trigger-action system
- **Analytics and reporting** with time-series data
- **Webhook delivery** for integrations

### ✅ Production Infrastructure
- **Docker** containerization
- **Docker Compose** for local development
- **PM2** process management
- **Nginx** reverse proxy configuration
- **Health checks** and monitoring
- **Error tracking** and logging

## 📁 New Project Structure

```
maahi-ai-platform-main/
├── api/
│   ├── config/
│   │   ├── database.js          # Prisma client
│   │   ├── redis.js             # Redis connection
│   │   └── logger.js            # Winston logger
│   ├── middleware/
│   │   ├── auth.js              # JWT authentication
│   │   └── rateLimiter.js       # Rate limiting
│   ├── routes/
│   │   ├── auth.js              # Authentication routes
│   │   ├── agents.js            # Agent management
│   │   ├── calls.js             # Call history
│   │   ├── knowledge.js         # Knowledge base
│   │   └── automations.js       # Workflow automation
│   ├── services/
│   │   ├── authService.js       # Auth business logic
│   │   ├── agentService.js      # Agent operations
│   │   ├── callService.js       # Call management
│   │   ├── voiceService.js      # STT/TTS integration
│   │   ├── llmService.js        # LLM streaming
│   │   ├── storageService.js    # S3 file storage
│   │   └── documentService.js   # Document processing
│   ├── sockets/
│   │   └── voiceSocket.js       # WebSocket handlers
│   ├── queues/
│   │   └── jobQueue.js          # Background jobs
│   └── server.js                # Main server file
├── prisma/
│   └── schema.prisma            # Database schema
├── src/
│   ├── lib/
│   │   └── api.ts               # API client
│   └── hooks/
│       └── useVoiceSocket.ts    # WebSocket hook
├── docker-compose.yml           # Docker services
├── Dockerfile                   # Container image
├── .env.example                 # Environment template
└── SETUP.md                     # Setup instructions
```

## 🔧 Technology Stack

### Backend
- **Node.js** + Express.js
- **Socket.IO** for WebSocket
- **Prisma** ORM with PostgreSQL
- **Redis** for caching & queues
- **Bull** for job processing
- **JWT** for authentication
- **Winston** for logging
- **Helmet** for security

### Voice Services
- **Deepgram** - Real-time STT
- **ElevenLabs** - High-quality TTS
- **OpenRouter** - LLM streaming

### Storage & Processing
- **AWS S3** - File storage
- **pdf-parse** - PDF extraction
- **mammoth** - DOCX extraction
- **cheerio** - Web scraping

### Frontend (Existing)
- React + TypeScript
- Socket.IO Client
- Tailwind CSS + shadcn/ui

## 🚦 Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Setup Environment

```bash
cp .env.example .env
# Edit .env with your credentials
```

### 3. Start Services with Docker

```bash
docker-compose up -d postgres redis
```

### 4. Initialize Database

```bash
npm run db:generate
npm run db:push
```

### 5. Start Development

```bash
# Terminal 1: Backend
npm run server:dev

# Terminal 2: Frontend
npm run dev
```

Visit: http://localhost:8080

## 📊 Database Schema

### Core Models
- **User** - User accounts with authentication
- **Organization** - Multi-tenant organizations
- **Agent** - AI voice agents with configurations
- **Call** - Call records with transcripts
- **KnowledgeItem** - Documents, FAQs, URLs
- **Automation** - Workflow automations
- **Settings** - Organization settings
- **ApiKey** - API key management
- **Usage** - Usage tracking

### Relationships
- Users belong to Organizations
- Agents belong to Users/Organizations
- Calls belong to Agents and Users
- Knowledge items belong to Agents
- Automations belong to Organizations

## 🔐 Authentication Flow

1. User registers → Creates Organization + User
2. JWT token generated and returned
3. Token stored in localStorage
4. Token sent in Authorization header
5. Middleware validates token on each request
6. WebSocket authenticates with token in handshake

## 🎙️ Real-Time Voice Call Flow

1. **Client connects** to WebSocket with JWT token
2. **Client emits** `call:start` with agentId
3. **Server creates** call record in database
4. **Server initializes** Deepgram STT stream
5. **Client streams** audio chunks to server
6. **Deepgram transcribes** audio in real-time
7. **Server sends** transcript to LLM (streaming)
8. **LLM generates** response (streamed)
9. **ElevenLabs converts** text to speech
10. **Server streams** audio back to client
11. **Client plays** audio response
12. **Repeat** steps 5-11 for conversation
13. **Client emits** `call:end` to terminate
14. **Server saves** complete transcript

## 📦 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user
- `POST /api/auth/change-password` - Change password

### Agents
- `GET /api/agents` - List all agents
- `POST /api/agents` - Create agent
- `GET /api/agents/:id` - Get agent details
- `PUT /api/agents/:id` - Update agent
- `DELETE /api/agents/:id` - Delete agent
- `POST /api/agents/:id/toggle` - Toggle status
- `GET /api/agents/:id/analytics` - Get analytics

### Calls
- `GET /api/calls` - List calls with filters
- `GET /api/calls/:id` - Get call details
- `GET /api/calls/analytics/summary` - Get analytics

### Knowledge Base
- `POST /api/knowledge/upload` - Upload document
- `POST /api/knowledge/faq` - Add FAQ
- `POST /api/knowledge/url` - Add URL
- `GET /api/knowledge/agent/:agentId` - List items
- `DELETE /api/knowledge/:id` - Delete item

### Automations
- `GET /api/automations` - List automations
- `POST /api/automations` - Create automation
- `POST /api/automations/:id/toggle` - Toggle
- `DELETE /api/automations/:id` - Delete

## 🔌 WebSocket Events

### Client → Server
- `call:start` - Start new call
- `call:audio` - Stream audio chunk
- `call:end` - End call

### Server → Client
- `call:started` - Call initiated
- `call:transcript` - Transcript message
- `call:ai-chunk` - LLM response chunk
- `call:audio-response` - TTS audio chunk
- `call:error` - Error occurred
- `call:ended` - Call terminated

## 🎯 Environment Variables

See `.env.example` for complete list. Key variables:

```env
# Database
DATABASE_URL=postgresql://...

# Auth
JWT_SECRET=your-secret-key

# APIs
OPENROUTER_API_KEY=sk-or-...
DEEPGRAM_API_KEY=...
ELEVENLABS_API_KEY=...

# AWS
AWS_ACCESS_KEY_ID=...
AWS_SECRET_ACCESS_KEY=...
AWS_S3_BUCKET=...

# Redis
REDIS_URL=redis://localhost:6379
```

## 🚀 Deployment

### Docker Deployment

```bash
# Build and start all services
docker-compose up -d

# View logs
docker-compose logs -f app

# Stop services
docker-compose down
```

### PM2 Deployment

```bash
# Install PM2
npm install -g pm2

# Start application
pm2 start api/server.js --name maahi-api

# Monitor
pm2 monit

# View logs
pm2 logs maahi-api
```

### Production Checklist

- [ ] Set strong JWT_SECRET
- [ ] Configure production DATABASE_URL
- [ ] Setup AWS S3 bucket with CORS
- [ ] Add all API keys to .env
- [ ] Enable HTTPS with SSL certificate
- [ ] Configure Nginx reverse proxy
- [ ] Setup database backups
- [ ] Enable Redis persistence
- [ ] Configure monitoring (Sentry, etc.)
- [ ] Setup log rotation
- [ ] Configure rate limits
- [ ] Test WebSocket connections
- [ ] Test file uploads
- [ ] Test voice calls end-to-end

## 📈 Monitoring & Logging

### Application Logs
```bash
tail -f logs/combined.log  # All logs
tail -f logs/error.log     # Errors only
```

### Database Monitoring
```bash
npm run db:studio  # Prisma Studio
```

### Redis Monitoring
```bash
redis-cli monitor
```

### Job Queue Monitoring
- Bull Board can be added for visual queue monitoring

## 🔒 Security Features

- JWT token authentication
- Password hashing with bcrypt
- Rate limiting per endpoint
- Helmet security headers
- CORS configuration
- Input validation
- SQL injection prevention (Prisma)
- XSS protection
- Session management

## 🧪 Testing

```bash
# Run tests
npm test

# Run tests in watch mode
npm run test:watch
```

## 📚 Additional Resources

- [Setup Guide](./SETUP.md) - Detailed setup instructions
- [Prisma Docs](https://www.prisma.io/docs)
- [Socket.IO Docs](https://socket.io/docs)
- [Deepgram Docs](https://developers.deepgram.com)
- [ElevenLabs Docs](https://docs.elevenlabs.io)

## 🤝 Contributing

1. Fork the repository
2. Create feature branch
3. Commit changes
4. Push to branch
5. Create Pull Request

## 📄 License

MIT License - See LICENSE file

## 💬 Support

- Email: support@maahi-ai.com
- GitHub Issues: [Create Issue]
- Documentation: https://docs.maahi-ai.com

---

**Built with ❤️ for the Indian market** 🇮🇳
