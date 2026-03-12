@echo off
echo ========================================
echo   RESTARTING BACKEND WITH SPEED FIXES
echo ========================================
echo.
echo Stopping any existing backend...
taskkill /F /IM node.exe 2>nul
timeout /t 2 /nobreak >nul
echo.
echo Starting optimized backend...
echo.
cd /d "%~dp0"
node api/server.js
