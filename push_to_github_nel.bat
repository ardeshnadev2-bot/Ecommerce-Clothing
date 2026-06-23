@echo off
set "PATH=d:\123\git\cmd;%PATH%"
title Push E-Commerce to GitHub
echo ======================================================================
echo              PUSHING E-COMMERCE CODEBASE TO GITHUB
echo ======================================================================
echo.
echo Checking Git status...
git status
echo.
echo Pushing changes to GitHub (origin main)...
git push origin main
if %errorlevel% equ 0 (
    echo.
    echo ======================================================================
    echo   Success! Code successfully pushed to GitHub.
    echo ======================================================================
) else (
    echo.
    echo [ERROR] Git push failed. Please log in or check your permissions in this window.
)
echo.
pause
