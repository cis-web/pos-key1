@echo off
title Market System Server
cd /d "C:\market-system"
start /min cmd /c "node server.js"
timeout /t 2 >nul
start http://localhost:3000