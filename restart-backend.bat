@echo off
echo Restarting AURIX AI Backend Server...
echo.

cd /d "%~dp0"

echo Stopping any existing Node processes...
taskkill /F /IM node.exe 2>nul
timeout /t 2 /nobreak >nul

echo Starting backend server...
start "AURIX AI Backend" cmd /k "node api/server.js"

echo.
echo Backend server restarted!
echo Check the new window for server logs.
pause
