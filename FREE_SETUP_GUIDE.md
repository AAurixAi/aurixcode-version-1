# 🆓 FREE Backend Setup Guide - Zero Cost

This guide shows you how to connect and run the AURIX AI backend completely FREE using free tiers and local services.

## 🎯 What You'll Get (100% FREE)

- ✅ Local PostgreSQL database (FREE)
- ✅ Local Redis cache (FREE)
- ✅ OpenRouter API with FREE models (FREE)
- ✅ Basic authentication (FREE)
- ✅ Full backend functionality (FREE)

**Optional (Can skip for now):**
- Voice features (Deepgram/ElevenLabs have free trials)
- File storage (Can use local storage instead of AWS)

---

## 📋 Prerequisites

- Windows, Mac, or Linux computer
- Node.js 18+ installed
- Internet connection

---

## 🚀 STEP-BY-STEP SETUP (15 Minutes)

### STEP 1: Install Node.js (If not installed)

**Check if you have Node.js:**
```bash
node --version
```

If you see a version number (like v18.x.x), skip to Step 2.

**If not installed:**

**Windows:**
1. Go to: https://nodejs.org/
2. Download "LTS" version
3. Run installer
4. Restart terminal

**Mac:**
```bash
# Using Homebrew
brew install node
```

**Linux (Ubuntu/Debian):**
```bash
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs
```

---

### STEP 2: Install PostgreSQL (FREE Local Database)

**Windows:**
1. Download: https://www.postgresql.org/download/windows/
2. Run installer
3. Set password: `postgres` (remember this!)
4. Keep default port: 5432
5. Finish installation

**Mac:**
```bash
# Using Homebrew
brew install postgresql@14
brew services start postgresql@14
```

**Linux (Ubuntu/Debian):**
```bash
sudo apt update
sudo apt install postgresql postgresql-contrib
sudo systemctl start postgresql
sudo systemctl enable postgresql
```

**Verify PostgreSQL is running:**
```bash
# Windows (in Command Prompt)
pg_isready

# Mac/Linux
psql --version
```

---

### STEP 3: Install Redis (FREE Local Cache)

**Windows:**
1. Download: https://github.com/microsoftarchive/redis/releases
2. Download `Redis-x64-3.0.504.msi`
3. Run installer
4. Keep default settings

**Mac:**
```bash
brew install redis
brew services start redis
```

**Linux (Ubuntu/Debian):**
```bash
sudo apt install redis-server
sudo systemctl start redis
sudo systemctl enable redis
```

**Verify Redis is running:**
```bash
redis-cli ping
# Should return: PONG
```

---

### STEP 4: Get FREE OpenRouter API Key

1. Go to: https://openrouter.ai/
2. Click "Sign In" (top right)
3. Sign up with Google/GitHub (FREE)
4. Go to: https://openrouter.ai/keys
5. Click "Create Key"
6. Copy your API key (starts with `sk-or-v1-...`)

**FREE Models Available:**
- `openrouter/free` - Free model
- `google/gemini-flash-1.5` - Free
- `meta-llama/llama-3-8b-instruct:free` - Free

---

### STEP 5: Setup Project

**Open Terminal/Command Prompt and run:**

```bash
# Navigate to project folder
cd maahi-ai-platform-main

# Install dependencies (takes 2-3 minutes)
npm install
```

---

### STEP 6: Create Database

**Windows (Command Prompt):**
```bash
# Login to PostgreSQL
psql -U postgres

# Create database
CREATE DATABASE aurix_ai;

# Exit
\q
```

**Mac/Linux:**
```bash
# Create database
createdb aurix_ai

# Or using psql
psql -U postgres
CREATE DATABASE aurix_ai;
\q
```

---

### STEP 7: Configure Environment Variables

**Create `.env` file:**

```bash
# Copy example file
cp .env.example .env
```

**Edit `.env` file with these FREE settings:**

```env
# ============================================
# REQUIRED - FREE SETTINGS
# ============================================

# Database (Local PostgreSQL - FREE)
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/aurix_ai?schema=public"

# Redis (Local Redis - FREE)
REDIS_URL="redis://localhost:6379"

# Server
PORT=3001
NODE_ENV=development
FRONTEND_URL=http://localhost:8080

# JWT Secret (Generate random string - FREE)
JWT_SECRET="my-super-secret-jwt-key-change-this-to-something-random-and-long"
SESSION_SECRET="another-secret-for-sessions-make-it-random-too"

# OpenRouter API (FREE tier)
OPENROUTER_API_KEY=sk-or-v1-YOUR-KEY-HERE

# ============================================
# OPTIONAL - Can skip for now
# ============================================

# Voice Services (Optional - has free trials)
# DEEPGRAM_API_KEY=
# ELEVENLABS_API_KEY=

# File Storage (Optional - can use local storage)
# AWS_ACCESS_KEY_ID=
# AWS_SECRET_ACCESS_KEY=
# AWS_S3_BUCKET=

# Email (Optional)
# SMTP_HOST=
# SMTP_PORT=
# SMTP_USER=
# SMTP_PASS=
```

**Important:** Replace `sk-or-v1-YOUR-KEY-HERE` with your actual OpenRouter API key from Step 4!

---

### STEP 8: Initialize Database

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

---

### STEP 9: Start Backend Server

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

**✅ Backend is now running!**

---

### STEP 10: Start Frontend (New Terminal)

**Open a NEW terminal window:**

```bash
# Navigate to project
cd maahi-ai-platform-main

# Start frontend
npm run dev
```

You should see:
```
VITE v5.x.x  ready in xxx ms

➜  Local:   http://localhost:8080/
```

---

### STEP 11: Test Everything

1. **Open browser:** http://localhost:8080

2. **Register a new account:**
   - Click "Login" button
   - Enter email: `test@example.com`
   - Enter password: `password123`
   - Enter name: `Test User`
   - Click "Sign In"

3. **You should see the dashboard!** 🎉

---

## 🧪 Verify Backend Connection

### Test 1: Health Check

Open new terminal:
```bash
curl http://localhost:3001/health
```

Should return:
```json
{"status":"ok","timestamp":"2026-03-05T..."}
```

### Test 2: Check Database

```bash
npm run db:studio
```

Opens Prisma Studio at http://localhost:5555
- You should see your database tables
- Check "User" table for your registered user

### Test 3: Check Redis

```bash
redis-cli ping
```

Should return: `PONG`

---

## 🎨 Using FREE Features

### 1. Create AI Agents (FREE)

1. Go to "Agents" page
2. Click "Create Agent"
3. Fill in:
   - Name: "My First Agent"
   - Voice Model: Nova
   - Language: English (India)
   - Model: `openrouter/free` ← FREE!
4. Click "Create Agent"

### 2. Test Chat (FREE)

The chat endpoint uses FREE OpenRouter models:
- No credit card required
- Rate limits apply (reasonable for testing)
- Multiple free models available

### 3. View Call History (FREE)

All call logs stored in your local database - completely free!

### 4. Analytics (FREE)

All analytics calculated from your local database - no external costs!

---

## 💡 FREE Alternatives for Optional Features

### Voice Features (Optional)

**Option 1: Use Browser APIs (100% FREE)**
- Current implementation uses browser Speech Recognition
- Works in Chrome/Edge
- No API keys needed

**Option 2: Free Trials**
- Deepgram: $200 free credit (https://deepgram.com/)
- ElevenLabs: 10,000 characters/month free (https://elevenlabs.io/)

### File Storage (Optional)

**Option 1: Local Storage (100% FREE)**
Create `uploads` folder:
```bash
mkdir uploads
```

Modify `api/services/storageService.js` to use local storage instead of S3.

**Option 2: Free Cloud Storage**
- Cloudinary: 25GB free (https://cloudinary.com/)
- Supabase Storage: 1GB free (https://supabase.com/)

---

## 🐛 Troubleshooting

### Problem: "Cannot connect to database"

**Solution:**
```bash
# Check if PostgreSQL is running
# Windows
pg_isready

# Mac/Linux
sudo systemctl status postgresql

# Start PostgreSQL if stopped
# Windows: Start from Services
# Mac: brew services start postgresql
# Linux: sudo systemctl start postgresql
```

### Problem: "Redis connection refused"

**Solution:**
```bash
# Check if Redis is running
redis-cli ping

# Start Redis if stopped
# Windows: Start from Services
# Mac: brew services start redis
# Linux: sudo systemctl start redis
```

### Problem: "Port 3001 already in use"

**Solution:**
```bash
# Find what's using the port
# Windows
netstat -ano | findstr :3001

# Mac/Linux
lsof -i :3001

# Kill the process or change port in .env
PORT=3002
```

### Problem: "Module not found"

**Solution:**
```bash
# Reinstall dependencies
rm -rf node_modules
npm install
```

### Problem: "Prisma Client not generated"

**Solution:**
```bash
npm run db:generate
```

---

## 📊 What's Running (All FREE)

```
┌─────────────────────────────────────┐
│   Your Computer (FREE)              │
├─────────────────────────────────────┤
│                                     │
│  Frontend (Port 8080)               │
│  ↓                                  │
│  Backend (Port 3001)                │
│  ↓                                  │
│  PostgreSQL (Port 5432) - FREE      │
│  Redis (Port 6379) - FREE           │
│                                     │
└─────────────────────────────────────┘
         ↓
    Internet
         ↓
┌─────────────────────────────────────┐
│  OpenRouter API (FREE tier)         │
│  - Free models available            │
│  - No credit card required          │
└─────────────────────────────────────┘
```

---

## 🎯 Quick Start Commands

**Every time you want to start the app:**

```bash
# Terminal 1: Backend
cd maahi-ai-platform-main
npm run server:dev

# Terminal 2: Frontend (new window)
cd maahi-ai-platform-main
npm run dev
```

**Or use the automated script:**

```bash
# Linux/Mac
chmod +x start.sh
./start.sh

# Windows
start.bat
```

---

## 💰 Cost Breakdown

| Service | Cost | Notes |
|---------|------|-------|
| PostgreSQL | $0 | Local installation |
| Redis | $0 | Local installation |
| Node.js | $0 | Free runtime |
| OpenRouter | $0 | Free tier available |
| Development | $0 | All local |
| **TOTAL** | **$0** | **100% FREE!** |

---

## 🚀 Next Steps (All FREE)

1. **Create more agents** - Unlimited, free
2. **Test different models** - Use free OpenRouter models
3. **Build knowledge base** - Store locally, free
4. **Create automations** - All local, free
5. **View analytics** - Calculated locally, free

---

## 📚 Free Learning Resources

- OpenRouter Docs: https://openrouter.ai/docs
- PostgreSQL Tutorial: https://www.postgresqltutorial.com/
- Redis Tutorial: https://redis.io/docs/getting-started/
- Prisma Docs: https://www.prisma.io/docs

---

## 🆘 Need Help?

### Check Logs
```bash
# Backend logs
tail -f logs/combined.log

# Or check console output
```

### Database Issues
```bash
# View database
npm run db:studio

# Reset database (WARNING: Deletes all data)
npm run db:push -- --force-reset
```

### Still Stuck?

1. Make sure PostgreSQL is running: `pg_isready`
2. Make sure Redis is running: `redis-cli ping`
3. Check your `.env` file has correct values
4. Try restarting both servers

---

## ✅ Success Checklist

- [ ] Node.js installed
- [ ] PostgreSQL installed and running
- [ ] Redis installed and running
- [ ] OpenRouter API key obtained (FREE)
- [ ] Dependencies installed (`npm install`)
- [ ] Database created (`aurix_ai`)
- [ ] `.env` file configured
- [ ] Database initialized (`npm run db:push`)
- [ ] Backend starts without errors
- [ ] Frontend starts without errors
- [ ] Can register a new user
- [ ] Can login successfully
- [ ] Can create an agent
- [ ] Dashboard loads correctly

---

## 🎉 You're Done!

You now have a fully functional AI voice platform running completely FREE on your local machine!

**No credit card required. No subscriptions. No hidden costs.**

---

**Total Setup Time:** 15-20 minutes
**Total Cost:** $0.00
**Status:** ✅ Production-ready backend running locally!
