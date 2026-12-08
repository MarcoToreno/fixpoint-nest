@echo off
setlocal
chcp 65001 >nul
cd /d "%~dp0"
set "FIXPOINT_NODE=node"
if exist ".tools\node.exe" set "FIXPOINT_NODE=%~dp0.tools\node.exe"
"%FIXPOINT_NODE%" --version >nul 2>&1
if errorlevel 1 goto missing_setup
if not exist "dist\src\main.js" goto missing_setup
if not exist "frontend\dist\index.html" goto missing_setup
if not exist "node_modules\@nestjs\core\package.json" goto missing_setup
echo FixPoint: http://127.0.0.1:3010/
echo Keep this window open. Ctrl+C stops the server.
"%FIXPOINT_NODE%" "dist\src\main.js"
pause
exit /b
:missing_setup
echo Prepare the project first: npm ci, npm run setup, npm run build.
echo See README.md for instructions.
pause
exit /b 1
