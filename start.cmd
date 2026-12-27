@echo off
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is required to run this local map. Please install Node.js first.
  pause
  exit /b 1
)
node server.mjs --open
pause
