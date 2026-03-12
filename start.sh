#!/bin/bash

# AURIX AI Platform - Quick Start Script
# This script sets up and starts the entire application

set -e

echo "🚀 AURIX AI Platform - Quick Start"
echo "=================================="
echo ""

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check if .env exists
if [ ! -f .env ]; then
    echo -e "${YELLOW}⚠️  .env file not found${NC}"
    echo "Creating .env from .env.example..."
    cp .env.example .env
    echo -e "${GREEN}✓ Created .env file${NC}"
    echo ""
    echo -e "${YELLOW}⚠️  IMPORTANT: Edit .env file with your API keys before continuing${NC}"
    echo "Required:"
    echo "  - DATABASE_URL (default is fine for Docker)"
    echo "  - JWT_SECRET (generate a random string)"
    echo "  - OPENROUTER_API_KEY (get from https://openrouter.ai/)"
    echo ""
    read -p "Press Enter after editing .env file..."
fi

# Check if Docker is installed
if command -v docker &> /dev/null; then
    echo "✓ Docker found"
    
    # Check if Docker Compose is available
    if command -v docker-compose &> /dev/null || docker compose version &> /dev/null; then
        echo "✓ Docker Compose found"
        
        # Start PostgreSQL and Redis
        echo ""
        echo "📦 Starting PostgreSQL and Redis..."
        if command -v docker-compose &> /dev/null; then
            docker-compose up -d postgres redis
        else
            docker compose up -d postgres redis
        fi
        
        echo -e "${GREEN}✓ Database services started${NC}"
        echo "Waiting 5 seconds for services to initialize..."
        sleep 5
    else
        echo -e "${YELLOW}⚠️  Docker Compose not found${NC}"
        echo "Please install Docker Compose or start PostgreSQL and Redis manually"
        exit 1
    fi
else
    echo -e "${YELLOW}⚠️  Docker not found${NC}"
    echo "Please ensure PostgreSQL and Redis are running manually"
    echo "PostgreSQL: localhost:5432"
    echo "Redis: localhost:6379"
    echo ""
    read -p "Press Enter if services are running..."
fi

# Check if node_modules exists
if [ ! -d "node_modules" ]; then
    echo ""
    echo "📦 Installing dependencies..."
    npm install
    echo -e "${GREEN}✓ Dependencies installed${NC}"
fi

# Generate Prisma client
echo ""
echo "🔧 Generating Prisma client..."
npm run db:generate

# Push database schema
echo ""
echo "🗄️  Initializing database..."
npm run db:push

echo ""
echo -e "${GREEN}✓ Setup complete!${NC}"
echo ""
echo "=================================="
echo "🎉 Ready to start!"
echo "=================================="
echo ""
echo "Starting servers..."
echo ""
echo "Backend will run on: http://localhost:3001"
echo "Frontend will run on: http://localhost:8080"
echo ""
echo "Press Ctrl+C to stop all servers"
echo ""

# Create logs directory if it doesn't exist
mkdir -p logs

# Start backend in background
echo "Starting backend server..."
npm run server:dev > logs/backend.log 2>&1 &
BACKEND_PID=$!

# Wait for backend to start
sleep 3

# Check if backend started successfully
if ps -p $BACKEND_PID > /dev/null; then
    echo -e "${GREEN}✓ Backend started (PID: $BACKEND_PID)${NC}"
else
    echo -e "${RED}✗ Backend failed to start${NC}"
    echo "Check logs/backend.log for errors"
    exit 1
fi

# Start frontend
echo "Starting frontend server..."
npm run dev

# Cleanup on exit
trap "echo ''; echo 'Stopping servers...'; kill $BACKEND_PID 2>/dev/null; exit" INT TERM
