# AURIX AI Platform - Production Setup Guide

## Prerequisites

- Node.js 18+ and npm
- PostgreSQL 14+
- Redis 6+
- AWS Account (for S3 storage)
- API Keys:
  - OpenRouter API Key
  - Deepgram API Key
  - ElevenLabs API Key
  - Twilio Account (optional)

## Installation Steps

### 1. Install Dependencies

```bash
cd maahi-ai-platform-main
npm install
```

### 2. Setup PostgreSQL Database

```bash
# Create database
createdb maahi_ai

# Or using psql
psql -U postgres
CREATE DATABASE maahi_ai;
\q
```

### 3. Setup Redis

```bash
# Install Redis (Ubuntu/Debian)
sudo apt-get install redis-server

# Start Redis
sudo systemctl start redis
sudo systemctl enable redis

# Verify Redis is running
redis-cli ping
# Should return: PONG
```

### 4. Configure Environment Variables

```bash
# Copy example env file
cp .env.example .env

# Edit .env with your credentials
nano .env
```

Required environment variables:
- `DATABASE_URL` - PostgreSQL connection string
- `JWT_SECRET` - Random secret for JWT tokens
- `OPENROUTER_API_KEY` - Your OpenRouter API key
- `DEEPGRAM_API_KEY` - Your Deepgram API key
- `ELEVENLABS_API_KEY` - Your ElevenLabs API key
- `AWS_ACCESS_KEY_ID` - AWS access key
- `AWS_SECRET_ACCESS_KEY` - AWS secret key
- `AWS_S3_BUCKET` - S3 bucket name
- `REDIS_URL` - Redis connection URL

### 5. Initialize Database

```bash
# Generate Prisma client
npm run db:generate

# Push schema to database
npm run db:push

# Or run migrations (recommended for production)
npm run db:migrate
```

### 6. Create Logs Directory

```bash
mkdir -p logs
```

### 7. Start the Application

#### Development Mode

```bash
# Terminal 1: Start backend server
npm run server:dev

# Terminal 2: Start frontend dev server
npm run dev
```

#### Production Mode

```bash
# Build frontend
npm run build

# Start backend server
npm run server

# Serve frontend with nginx or similar
```

## AWS S3 Setup

### 1. Create S3 Bucket

```bash
aws s3 mb s3://maahi-ai-uploads --region us-east-1
```

### 2. Configure CORS

Create `cors.json`:
```json
[
  {
    "AllowedHeaders": ["*"],
    "AllowedMethods": ["GET", "PUT", "POST", "DELETE"],
    "AllowedOrigins": ["http://localhost:8080", "https://yourdomain.com"],
    "ExposeHeaders": []
  }
]
```

Apply CORS:
```bash
aws s3api put-bucket-cors --bucket maahi-ai-uploads --cors-configuration file://cors.json
```

### 3. Create IAM User

1. Go to AWS IAM Console
2. Create new user: `maahi-ai-app`
3. Attach policy: `AmazonS3FullAccess` (or create custom policy)
4. Save Access Key ID and Secret Access Key

## API Keys Setup

### OpenRouter
1. Visit https://openrouter.ai/
2. Sign up and get API key
3. Add to `.env`: `OPENROUTER_API_KEY=sk-or-...`

### Deepgram
1. Visit https://deepgram.com/
2. Sign up for account
3. Get API key from dashboard
4. Add to `.env`: `DEEPGRAM_API_KEY=...`

### ElevenLabs
1. Visit https://elevenlabs.io/
2. Sign up for account
3. Get API key from profile
4. Add to `.env`: `ELEVENLABS_API_KEY=...`

### Twilio (Optional)
1. Visit https://www.twilio.com/
2. Sign up and get Account SID and Auth Token
3. Add to `.env`

## Testing the Setup

### 1. Check Database Connection

```bash
npm run db:studio
# Opens Prisma Studio at http://localhost:5555
```

### 2. Test API Endpoints

```bash
# Health check
curl http://localhost:3001/health

# Register user
curl -X POST http://localhost:3001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123",
    "name": "Test User"
  }'
```

### 3. Test WebSocket Connection

Open browser console on frontend and check for:
```
✓ WebSocket connected
✓ Authentication successful
```

## Production Deployment

### Using PM2

```bash
# Install PM2
npm install -g pm2

# Start application
pm2 start api/server.js --name maahi-api

# Save PM2 configuration
pm2 save

# Setup PM2 to start on boot
pm2 startup
```

### Using Docker

```bash
# Build image
docker build -t maahi-ai .

# Run container
docker run -d \
  --name maahi-ai \
  -p 3001:3001 \
  --env-file .env \
  maahi-ai
```

### Nginx Configuration

```nginx
server {
    listen 80;
    server_name api.yourdomain.com;

    location / {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }

    location /socket.io/ {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
    }
}
```

## Monitoring

### View Logs

```bash
# Application logs
tail -f logs/combined.log

# Error logs
tail -f logs/error.log

# PM2 logs
pm2 logs maahi-api
```

### Redis Monitoring

```bash
redis-cli monitor
```

### Database Monitoring

```bash
# Check active connections
psql -U postgres -d maahi_ai -c "SELECT count(*) FROM pg_stat_activity;"
```

## Troubleshooting

### Database Connection Issues
```bash
# Check PostgreSQL is running
sudo systemctl status postgresql

# Check connection
psql -U postgres -d maahi_ai -c "SELECT 1;"
```

### Redis Connection Issues
```bash
# Check Redis is running
sudo systemctl status redis

# Test connection
redis-cli ping
```

### WebSocket Issues
- Ensure CORS is properly configured
- Check firewall allows WebSocket connections
- Verify JWT token is being sent in handshake

### File Upload Issues
- Verify AWS credentials are correct
- Check S3 bucket permissions
- Ensure bucket CORS is configured

## Security Checklist

- [ ] Change all default secrets in `.env`
- [ ] Use strong JWT_SECRET (32+ characters)
- [ ] Enable HTTPS in production
- [ ] Configure rate limiting appropriately
- [ ] Set up database backups
- [ ] Enable Redis persistence
- [ ] Configure S3 bucket policies
- [ ] Set up monitoring and alerts
- [ ] Enable application logging
- [ ] Use environment-specific configs

## Support

For issues and questions:
- GitHub Issues: [Your Repo]
- Email: support@maahi-ai.com
- Documentation: https://docs.maahi-ai.com
