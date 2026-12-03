@echo off
REM ==========================================================
REM  Gestor Financeiro Pessoal - inicia API e frontend
REM  Requisitos: Node.js 20+ e MongoDB (local ou Atlas)
REM  Uso: de dois cliques neste arquivo (nao faz perguntas)
REM  Na primeira execucao cria backend\.env e popula o banco
REM  com dados de exemplo.
REM ==========================================================
chcp 65001 > nul
cd /d "%~dp0"

REM Node.js portatil: se existir a pasta "node" com node.exe dentro do projeto,
REM ela e usada no lugar de um Node instalado (funciona sem administrador).
if exist "%~dp0node\node.exe" (
  set "PATH=%~dp0node;%PATH%"
  echo Usando o Node.js portatil da pasta node\
)

where node > nul 2> nul
if errorlevel 1 (
  echo [ERRO] Node.js nao encontrado. Instale a versao LTS em https://nodejs.org e rode de novo.
  pause
  exit /b 1
)
echo Node.js:
node -v

echo.
echo === Backend ===
cd backend
set PRIMEIRA_VEZ=0
if not exist .env (
  copy .env.example .env > nul
  set PRIMEIRA_VEZ=1
  echo Arquivo backend\.env criado a partir do .env.example.
)
if not exist node_modules (
  echo Instalando dependencias do backend...
  call npm install
  if errorlevel 1 (
    echo [ERRO] npm install do backend falhou.
    pause
    exit /b 1
  )
)
if "%PRIMEIRA_VEZ%"=="1" (
  echo Populando o banco com dados de exemplo...
  call npm run seed
)
start "API - Gestor Financeiro" cmd /k npm start

echo.
echo === Frontend ===
cd ..\frontend
if not exist node_modules (
  echo Instalando dependencias do frontend ^(pode levar alguns minutos^)...
  call npm install
  if errorlevel 1 (
    echo [ERRO] npm install do frontend falhou.
    pause
    exit /b 1
  )
)
start "Angular - Gestor Financeiro" cmd /k npm start -- --open

echo.
echo API:      http://localhost:3000/api/saude
echo Frontend: http://localhost:4200  (abre sozinho quando compilar)
echo Para parar, feche as janelas "API" e "Angular".
echo Para repopular o banco: cd backend ^&^& npm run seed
timeout /t 15 > nul
