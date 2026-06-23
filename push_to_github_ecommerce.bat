@echo off
set "PATH=d:\123\git\cmd;%PATH%"
title Push E-Commerce to GitHub (New Project Name)
echo ======================================================================
echo           PUSHING CODE TO NEW GITHUB REPO: E-Commerce
echo ======================================================================
echo.
echo Setting Git remote origin to https://github.com/Mann0107/E-Commerce.git ...
git remote remove origin >nul 2>&1
git remote add origin https://github.com/Mann0107/E-Commerce.git
echo.
echo Checking Git status...
git status
echo.
echo Pushing changes to GitHub (origin main)...
echo.
echo * NOTE: If the repo "E-Commerce" doesn't exist yet on your GitHub,
echo * please create it first at: https://github.com/new
echo.
git push -u origin main
if %errorlevel% equ 0 (
    echo.
    echo ======================================================================
    echo   Success! Code successfully pushed to https://github.com/Mann0107/E-Commerce.git
    echo ======================================================================
) else (
    echo.
    echo [ERROR] Git push failed.
    echo * Make sure you have created the repository "E-Commerce" on your GitHub account.
    echo * Make sure you have authorized access in this window.
)
echo.
pause
