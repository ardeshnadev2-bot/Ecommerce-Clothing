@echo off
set "PATH=d:\123\git\cmd;%PATH%"
title Deploy E-Commerce to Vercel
echo ======================================================================
echo             DEPLOYING E-COMMERCE CODEBASE TO VERCEL
echo ======================================================================
echo.
echo Launching Vercel deployment...
echo.
echo * If you are not logged in, this will open your browser to authorize Vercel.
echo * Please confirm the login in your web browser.
echo.
npx vercel deploy --prod
if %errorlevel% equ 0 (
    echo.
    echo ======================================================================
    echo   Success! Code successfully deployed to Vercel.
    echo ======================================================================
) else (
    echo.
    echo [ERROR] Vercel deployment failed.
)
echo.
pause
