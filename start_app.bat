@echo off
echo Starting MetaMorph Application...
echo.

REM Get the directory of the batch script
set SCRIPT_DIR=%~dp0

REM Change to the script's directory (project root)
cd /d "%SCRIPT_DIR%"

echo Starting Next.js development server (Frontend)...
START "MetaMorph Frontend (localhost:9002)" npm run dev

echo.
echo Starting Genkit development server (AI Backend)...
START "MetaMorph AI Backend (Genkit)" npm run genkit:dev

echo.
echo Both servers are starting in separate windows.
echo Please wait for them to initialize.
echo.
echo Once ready, open http://localhost:9002 in your browser.
echo.
echo To stop the application, close both new command prompt windows (or press Ctrl+C in each).
echo.
REM The pause command is removed so this initial window can close automatically if desired,
REM or the user can close it. The two STARTed windows are the important ones.
REM If you want this window to stay open until you press a key, uncomment the next line:
REM pause
