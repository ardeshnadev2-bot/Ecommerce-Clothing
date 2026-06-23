@echo off
echo ======================================================================
echo           STARTING CHROME WITH REMOTE DEBUGGING (PORT 9222)
echo ======================================================================
echo.
echo Launching Google Chrome with an isolated profile...
start "" "C:\Program Files\Google\Chrome\Application\chrome.exe" --remote-debugging-port=9222 --remote-allow-origins=* --user-data-dir="C:\Users\dgond\AppData\Local\Google\Chrome\User Data Debug"
echo.
echo Chrome has been launched. Please keep Chrome open.
echo You can close this Command Prompt window now.
echo.
pause
