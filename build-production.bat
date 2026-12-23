@echo off
title Touch Portal Designer - Build Production
echo Creating production build (dist/ folder)...
echo.
call npm run build
if %ERRORLEVEL% equ 0 (
    echo.
    echo [SUCCESS] Build complete! You can find the output in the dist/ folder.
    echo To preview the build, run 'npm run preview'.
) else (
    echo.
    echo [ERROR] Build failed.
)
pause
