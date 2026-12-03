@echo off
REM ==========================================================
REM  Popula o banco (local ou Atlas) com 10 movimentacoes de exemplo.
REM  ATENCAO: apaga as movimentacoes existentes.
REM  Usa a MONGODB_URI do backend\.env.
REM ==========================================================
chcp 65001 > nul
cd /d "%~dp0"
if exist "%~dp0node\node.exe" set "PATH=%~dp0node;%PATH%"

where node > nul 2> nul
if errorlevel 1 (
  echo [ERRO] Node.js nao encontrado.
  pause
  exit /b 1
)
cd backend
if not exist .env (
  echo [ERRO] backend\.env nao existe. Crie a partir do .env.example e coloque a sua MONGODB_URI.
  pause
  exit /b 1
)
if not exist node_modules (
  echo Instalando dependencias do backend...
  call npm install
)
call npm run seed
pause
