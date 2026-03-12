# Backend Connection Guide - Step by Step

This guide shows you exactly how to connect and run the backend with the frontend.

## 🎯 Quick Start (5 Minutes)

### Step 1: Install Dependencies

```bash
cd maahi-ai-platform-main
npm install
```

### Step 2: Setup Local Database & Redis (Using Docker - Easiest)

```bash
# Start PostgreSQL and Redis with Docker
docker-compose up -d postgres redis

# Wait 10 seconds for services to start
# Verify they're running
docker ps
```

**Don't have Docker?** See "Manual Setup" section below.

### Step 3: Create Environment File

```bash
# Copy the example file
cp .env.example .env
```

**Edit `.env` file with minimum required values:**

```env
# Database (if using Docker, this is already correct)
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/maahi_ai?schema=public"

# Redis (if using Docker, this is already correct)
REDIS_URL="redis://localhost:6379"

# JWT Secret (generate a random string)
JWT_SECRET="your-super-secret-key-min-32-characters-long"
SESSION_SECRET="another-secret-key-for-sessions"

# Server
PORT=3001
NODE_ENV=development
FRONTEND_URL=http://localhost:8080

# OpenRouter (get free key from https://openrouter.ai/)
OPENROUTER_API_KEY=sk-or-v1-your-key-here

# Optional: For real-time voice (can skip for now)
# DEEPGRAM_API_KEY=your-key
# ELEVENLABS_API_KEY=your-key

# Optional: For file uploads (can skip for now)
# AWS_ACCESS_KEY_ID=your-key
# AWS_SECRET_ACCESS_KEY=your-secret
# AWS_S3_BUCKET=your-bucket
```

### Step 4: Initialize Database

```bash
# Generate Prisma client
npm run db:generate

# Create database tables
npm run db:push
```

You should see:
```
✔ Generated Prisma Client
✔ Database synchronized
```

### Step 5: Start Backend Server

```bash
npm run server:dev
```

You should see:
```
✓ Redis connected
🚀 Server running on http://localhost:3001
📡 WebSocket ready for real-time voice calls
🔒 Environment: development
```

### Step 6: Start Frontend (New Terminal)

```bash
# Open a new terminal window
npm run dev
```

You should see:
```
VITE v5.x.x  ready in xxx ms

➜  Local:   http://localhost:8080/
```

### Step 7: Test the Connection

Open browser to: **http://localhost:8080**

1. Click "Login" button
2. Try to register a new account
3. If successful, you're connected! 🎉

---

## 🔍 Detailed Connection Architecture

### How Frontend Connects to Backend

```
┌─────────────────┐
│   Frontend      │
│  (Port 8080)    │
└────────┬────────┘
         │
         │ HTTP/HTTPS Requests
         │ WebSocket Connection
         │
         ▼
┌─────────────────┐
│   Backend       │
│  (Port 3001)    │
├─────────────────┤
│  Express Server │
│  Socket.IO      │
└────────┬────────┘
         │
    ┌────┴────┐
    │         │
    ▼         ▼
┌────────┐ ┌────────┐
│Postgres│ │ Redis  │
│  5432  │ │  6379  │
└────────┘ └────────┘
```

### Connection Points

#### 1. HTTP API Calls
**Frontend → Backend**

```typescript
// src/lib/api.ts
const API_URL = 'http://localhost:3001';

// Example: Login
await fetch(`${API_URL}/api/auth/login`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ email, password })
});
```

**Vite Proxy (Automatic)**
```javascript
// vite.config.ts already configured
proxy: {
  '/api': 'http://localhost:3001',
}
```

This means:
- Frontend calls: `/api/auth/login`
- Vite forwards to: `http://localhost:3001/api/auth/login`

#### 2. WebSocket Connection
**Frontend → Backend**

```typescript
// src/hooks/useVoiceSocket.ts
const socket = io('http://localhost:3001', {
  auth: { token: localStorage.getItem('auth_token') },
  transports: ['websocket'],
});
```

#### 3. Database Connection
**Backend → PostgreSQL**

```javascript
// api/config/database.js
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient({
  datasources: {
    db: {
      url: process.env.DATABASE_URL
    }
  }
});
```

#### 4. Redis Connection
**Backend → Redis**

```javascript
// api/config/redis.js
import Redis from 'ioredis';

const redis = new Redis(process.env.REDIS_URL);
```

---

## 🛠️ Manual Setup (Without Docker)

### Install PostgreSQL

**Ubuntu/Debian:**
```bash
sudo apt update
sudo apt install postgresql postgresql-contrib
sudo systemctl start postgresql
sudo systemctl enable postgresql

# Create database
sudo -u postgres createdb maahi_ai

# Set password
sudo -u postgres psql
ALTER USER postgres PASSWORD 'postgres';
\q
```

**macOS:**
```bash
brew install postgresql@14
brew services start postgresql@14

# Create database
createdb maahi_ai
```

**Windows:**
1. Download from: https://www.postgresql.org/download/windows/
2. Install and set password
3. Create database using pgAdmin

### Install Redis

**Ubuntu/Debian:**
```bash
sudo apt install redis-server
sudo systemctl start redis
sudo systemctl enable redis
```

**macOS:**
```bash
brew install redis
brew services start redis
```

**Windows:**
1. Download from: https://github.com/microsoftarchive/redis/releases
2. Install and start service

---

## 🧪 Testing the Connection

### Test 1: Backend Health Check

```bash
curl http://localhost:3001/health
```

Expected response:
```json
{
  "status": "ok",
  "timestamp": "2026-03-05T..."
}
```

### Test 2: Register User

```bash
curl -X POST http://localhost:3001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123",
    "name": "Test User"
  }'
```

Expected response:
```json
{
  "user": {
    "id": "...",
    "email": "test@example.com",
    "name": "Test User"
  },
  "token": "eyJhbGciOiJIUzI1NiIs..."
}
```

### Test 3: Login

```bash
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }'
```

### Test 4: Get Agents (with token)

```bash
# Replace YOUR_TOKEN with token from login
curl http://localhost:3001/api/agents \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Test 5: WebSocket Connection

Open browser console on http://localhost:8080 and run:

```javascript
const socket = io('http://localhost:3001', {
  auth: { token: localStorage.getItem('auth_token') }
});

socket.on('connect', () => {
  console.log('✓ Connected to WebSocket');
});

socket.on('connect_error', (error) => {
  console.error('✗ Connection failed:', error);
});
```

---

## 🔧 Frontend Configuration

### Update API URL (if needed)

Create `.env.local` in root:

```env
VITE_API_URL=http://localhost:3001
```

Or for production:

```env
VITE_API_URL=https://api.yourdomain.com
```

### Verify Vite Proxy

Check `vite.config.ts`:

```typescript
export default defineConfig({
  server: {
    proxy: {
      '/api': 'http://localhost:3001',  // ← Should match your backend
    },
  },
});
```

---

## 🚨 Common Connection Issues

### Issue 1: "Cannot connect to database"

**Check:**
```bash
# Is PostgreSQL running?
sudo systemctl status postgresql  # Linux
brew services list                # macOS

# Can you connect manually?
psql postgresql://postgres:postgres@localhost:5432/maahi_ai
```

**Fix:**
```bash
# Start PostgreSQL
sudo systemctl start postgresql  # Linux
brew services start postgresql   # macOS

# Check DATABASE_URL in .env matches your setup
```

### Issue 2: "Redis connection refused"

**Check:**
```bash
# Is Redis running?
redis-cli ping  # Should return "PONG"
```

**Fix:**
```bash
# Start Redis
sudo systemctl start redis  # Linux
brew services start redis   # macOS
```

### Issue 3: "Port 3001 already in use"

**Check:**
```bash
# What's using port 3001?
lsof -i :3001  # macOS/Linux
netstat -ano | findstr :3001  # Windows
```

**Fix:**
```bash
# Kill the process
kill -9 <PID>  # macOS/Linux

# Or change port in .env
PORT=3002
```

### Issue 4: "CORS error in browser"

**Check backend logs for:**
```
Access to fetch at 'http://localhost:3001/api/...' from origin 'http://localhost:8080' has been blocked by CORS
```

**Fix:**
Verify in `api/server.js`:
```javascript
app.use(cors({
  origin: 'http://localhost:8080',  // ← Should match frontend
  credentials: true,
}));
```

### Issue 5: "WebSocket connection failed"

**Check browser console:**
```
WebSocket connection to 'ws://localhost:3001/socket.io/' failed
```

**Fix:**
1. Ensure backend is running
2. Check firewall isn't blocking WebSocket
3. Verify token is valid:
```javascript
console.log(localStorage.getItem('auth_token'));
```

### Issue 6: "Prisma Client not generated"

**Error:**
```
Cannot find module '@prisma/client'
```

**Fix:**
```bash
npm run db:generate
```

---

## 📊 Monitoring Connections

### View Active Connections

**Backend logs:**
```bash
# Watch logs in real-time
tail -f logs/combined.log
```

**Database connections:**
```bash
# Open Prisma Studio
npm run db:studio
# Opens http://localhost:5555
```

**Redis connections:**
```bash
redis-cli
> CLIENT LIST
```

### Check Connection Status

Create a simple status page:

```bash
curl http://localhost:3001/health
```

---

## 🚀 Production Connection

### Environment Variables

```env
# Production .env
NODE_ENV=production
PORT=3001
FRONTEND_URL=https://yourdomain.com

DATABASE_URL=postgresql://user:pass@prod-db:5432/maahi_ai
REDIS_URL=redis://prod-redis:6379

# Use strong secrets
JWT_SECRET=<64-character-random-string>
SESSION_SECRET=<64-character-random-string>
```

### Nginx Configuration

```nginx
# /etc/nginx/sites-available/maahi-ai

# Backend API
server {
    listen 80;
    server_name api.yourdomain.com;

    location / {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_cache_bypass $http_upgrade;
    }

    # WebSocket support
    location /socket.io/ {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
    }
}

# Frontend
server {
    listen 80;
    server_name yourdomain.com;

    root /var/www/maahi-ai/dist;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    # Proxy API calls to backend
    location /api {
        proxy_pass http://localhost:3001;
    }
}
```

### SSL/HTTPS Setup

```bash
# Install Certbot
sudo apt install certbot python3-certbot-nginx

# Get SSL certificate
sudo certbot --nginx -d yourdomain.com -d api.yourdomain.com

# Auto-renewal
sudo certbot renew --dry-run
```

---

## 📝 Connection Checklist

Before starting development:

- [ ] PostgreSQL installed and running
- [ ] Redis installed and running
- [ ] `.env` file created with all required variables
- [ ] Database initialized (`npm run db:push`)
- [ ] Backend server starts without errors
- [ ] Frontend dev server starts
- [ ] Can register a new user
- [ ] Can login successfully
- [ ] Can create an agent
- [ ] WebSocket connects (check browser console)
- [ ] API calls work (check Network tab)

---

## 🆘 Need Help?

### Check Logs

```bash
# Backend logs
tail -f logs/combined.log
tail -f logs/error.log

# Frontend logs
# Check browser console (F12)
```

### Debug Mode

Start backend with debug logging:

```bash
LOG_LEVEL=debug npm run server:dev
```

### Database Issues

```bash
# Reset database (WARNING: Deletes all data)
npm run db:push -- --force-reset

# View database
npm run db:studio
```

### Still Stuck?

1. Check all services are running:
   ```bash
   docker ps  # If using Docker
   sudo systemctl status postgresql redis  # If manual
   ```

2. Verify environment variables:
   ```bash
   cat .env | grep -v "^#"
   ```

3. Test each connection individually (see Testing section above)

4. Check GitHub Issues or create a new one

---

**Ready to start?** Run these commands:

```bash
# Terminal 1
docker-compose up -d postgres redis
npm run db:generate
npm run db:push
npm run server:dev

# Terminal 2
npm run dev
```

Then open: **http://localhost:8080** 🚀
