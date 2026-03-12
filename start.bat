@echo off
REM AURIX AI Platform - Quick Start Script for Windows
REM This script sets up and starts the entire application

echo ========================================
echo AURIX AI Platform - Quick Start
echo ========================================
echo.

REM Check if .env exists
if not exist .env (
    echo [WARNING] .env file not found
    echo Creating .env from .env.example...
    copy .env.example .env
    echo [SUCCESS] Created .env file
    echo.
    echo [IMPORTANT] Edit .env file with your API keys before continuing
    echo Required:
    echo   - DATABASE_URL (default is fine for Docker)
    echo   - JWT_SECRET (generate a random string)
    echo   - OPENROUTER_API_KEY (get from https://openrouter.ai/)
    echo.
    pause
)

REM Check if Docker is installed
docker --version >nul 2>&1
if %errorlevel% equ 0 (
    echo [OK] Docker found
    
    REM Start PostgreSQL and Redis
    echo.
    echo Starting PostgreSQL and Redis...
    docker-compose up -d postgres redis
    
    echo [SUCCESS] Database services started
    echo Waiting 5 seconds for services to initialize...
    timeout /t 5 /nobreak >nul
) else (
    echo [WARNING] Docker not found
    echo Please ensure PostgreSQL and Redis are running manually
    echo PostgreSQL: localhost:5432
    echo Redis: localhost:6379
    echo.
    pause
)

REM Check if node_modules exists
if not exist node_modules (
    echo.
    echo Installing dependencies...
    call npm install
    echo [SUCCESS] Dependencies installed
)

REM Generate Prisma client
echo.
echo Generating Prisma client...
call npm run db:generate

REM Push database schema
echo.
echo Initializing database...
call npm run db:push

echo.
echo [SUCCESS] Setup complete!
echo.
echo ========================================
echo Ready to start!
echo ========================================
echo.
echo Backend will run on: http://localhost:3001
echo Frontend will run on: http://localhost:8080
echo.
echo Press Ctrl+C to stop servers
echo.

REM Create logs directory if it doesn't exist
if not exist logs mkdir logs

REM Start backend in new window
echo Starting backend server...
start "AURIX AI Backend" cmd /k "npm run server:dev"

REM Wait for backend to start
timeout /t 3 /nobreak >nul

REM Start frontend
echo Starting frontend server...
call npm run dev

pause
