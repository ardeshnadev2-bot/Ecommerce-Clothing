@echo off
set "PATH=d:\123\git\cmd;%PATH%"
title Push E-Commerce to GitHub (Project Repo)
echo ======================================================================
echo           PUSHING CODE TO GITHUB REPO: project
echo ======================================================================
echo.
echo Setting Git remote origin to https://github.com/Mann0107/project.git ...
git remote remove origin >nul 2>&1
git remote add origin https://github.com/Mann0107/project.git
echo.
echo Checking Git status...
git status
echo.
echo Pushing changes to GitHub (origin main)...
echo.
echo * NOTE: If the repo "project" doesn't exist yet on your GitHub,
echo * please create it first at: https://github.com/new
echo.
git push -u origin main
if %errorlevel% equ 0 (
    echo.
    echo ======================================================================
    echo   Success! Code successfully pushed to https://github.com/Mann0107/project.git
    echo ======================================================================
) else (
    echo.
    echo [ERROR] Git push failed.
    echo * Make sure you have created the repository "project" on your GitHub account.
    echo * Make sure you have authorized access in this window.
)
echo.
pause
