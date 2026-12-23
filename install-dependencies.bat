@echo off
title Touch Portal Designer - Install Dependencies
echo Installing project dependencies (npm install)...
echo.
call npm install
if %ERRORLEVEL% equ 0 (
    echo.
    echo [SUCCESS] Dependencies installed successfully.
    echo You can now run the app with run-dev.bat.
) else (
    echo.
    echo [ERROR] npm install failed. Check your internet connection or Node.js installation.
)
pause
