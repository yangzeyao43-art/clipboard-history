@echo off
set ELECTRON_RUN_AS_NODE=

echo Starting clipboard-history dev server...
echo.

REM Use node directly instead of npx to avoid env var issues
call node "node_modules\electron-vite\dist\cli.js" dev

if %ERRORLEVEL% NEQ 0 (
  echo.
  echo [ERROR] electron-vite exited with code %ERRORLEVEL%
  pause
)
