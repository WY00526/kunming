@echo off
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is required. Please install Node.js first.
  pause
  exit /b 1
)
echo LAN mode: use only on your trusted Wi-Fi network.
node server.mjs --lan --open
pause
