@echo off
title Touch Portal Designer - Development Server
echo Starting Vite development server...
echo.
npm run dev
if %ERRORLEVEL% neq 0 (
    echo.
    echo [ERROR] Failed to start server. Make sure you have run install-dependencies.bat first.
    pause
)
