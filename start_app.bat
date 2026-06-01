@echo off
echo Starting MetaMorph Application...
echo.

REM Get the directory of the batch script
set SCRIPT_DIR=%~dp0

REM Change to the script's directory (project root)
cd /d "%SCRIPT_DIR%"

echo Starting Next.js development server...
echo Ensure Ollama is available at http://localhost:11434 before using AI features.
START "MetaMorph App (Next.js)" npm run dev

echo.
echo The app is starting in a new window.
echo Please wait for Next.js to initialize.
echo.
echo Once ready, open the local URL shown by Next.js in that window.
echo By default this is http://localhost:3000, but a different port may be chosen if needed.
echo.
echo To stop the application, close the new command prompt window (or press Ctrl+C in it).
echo.
REM The pause command is removed so this initial window can close automatically if desired,
REM or the user can close it. The STARTed window is the important one.
REM If you want this window to stay open until you press a key, uncomment the next line:
REM pause
