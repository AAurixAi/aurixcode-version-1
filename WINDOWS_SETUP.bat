@echo off
echo ========================================
echo AURIX AI - Windows Setup Helper
echo ========================================
echo.

REM Check if we're in the right directory
if not exist package.json (
    echo [ERROR] package.json not found!
    echo.
    echo You are currently in: %CD%
    echo.
    echo Please make sure you are in the correct project directory.
    echo The directory should contain:
    echo   - package.json
    echo   - api folder
    echo   - src folder
    echo   - prisma folder
    echo.
    echo If you don't have these files, you need to:
    echo 1. Download the complete project from Kiro
    echo 2. Extract it to a folder
    echo 3. Run this script from that folder
    echo.
    pause
    exit /b 1
)

echo [OK] Found package.json
echo.

REM Check Node.js
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Node.js not found!
    echo.
    echo Please install Node.js from: https://nodejs.org/
    echo Download the LTS version and install it.
    echo.
    pause
    exit /b 1
)

echo [OK] Node.js found: 
node --version
echo.

REM Install dependencies
echo Installing dependencies (this may take 2-3 minutes)...
call npm install

if %errorlevel% neq 0 (
    echo [ERROR] Failed to install dependencies
    pause
    exit /b 1
)

echo.
echo [SUCCESS] Dependencies installed!
echo.
echo ========================================
echo Next Steps:
echo ========================================
echo.
echo 1. Install PostgreSQL from: https://www.postgresql.org/download/windows/
echo 2. Install Redis from: https://github.com/microsoftarchive/redis/releases
echo 3. Get FREE OpenRouter API key from: https://openrouter.ai/
echo 4. Copy .env.example to .env and add your API key
echo 5. Run: npm run db:generate
echo 6. Run: npm run db:push
echo 7. Run: npm run server:dev
echo.
echo See FREE_SETUP_GUIDE.md for detailed instructions
echo.
pause
