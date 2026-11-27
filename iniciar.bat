@echo off
REM ==========================================================
REM  Gestor Financeiro Pessoal - inicia API e frontend
REM  Requisitos: Node.js 20+ e MongoDB (local ou Atlas)
REM  Uso: dê dois cliques neste arquivo
REM ==========================================================
chcp 65001 > nul
cd /d "%~dp0"

where node > nul 2> nul
if errorlevel 1 (
  echo [ERRO] Node.js nao encontrado. Instale a versao LTS em https://nodejs.org e rode de novo.
  pause
  exit /b 1
)
echo Node.js encontrado:
node -v

echo.
echo === Backend ===
cd backend
if not exist .env (
  copy .env.example .env > nul
  echo Arquivo backend\.env criado a partir do .env.example.
  echo Se for usar o MongoDB Atlas, edite MONGODB_URI no backend\.env antes de continuar.
  pause
)
if not exist node_modules (
  echo Instalando dependencias do backend...
  call npm install || (echo [ERRO] npm install do backend falhou. & pause & exit /b 1)
)
choice /m "Popular o banco com dados de exemplo (apaga as movimentacoes atuais)"
if errorlevel 2 goto subir_api
call npm run seed
:subir_api
start "API - Gestor Financeiro" cmd /k npm start

echo.
echo === Frontend ===
cd ..\frontend
if not exist node_modules (
  echo Instalando dependencias do frontend ^(pode levar alguns minutos^)...
  call npm install || (echo [ERRO] npm install do frontend falhou. & pause & exit /b 1)
)
start "Angular - Gestor Financeiro" cmd /k npm start -- --open

echo.
echo API:      http://localhost:3000/api/saude
echo Frontend: http://localhost:4200  (abre sozinho quando compilar)
echo Para parar, feche as duas janelas de terminal abertas.
pause
