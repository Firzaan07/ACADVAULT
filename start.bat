@echo off
REM Start script for Academia Guardian - Frontend & Backend (Windows)

echo.
echo ======================================
echo 🚀 Academia Guardian - Start Script
echo ======================================
echo.
echo This script will start both frontend and backend servers.
echo.

REM Check if .env files exist
echo 📋 Checking configuration...
echo.

if not exist "academia-guardian-backend\.env" (
    echo ❌ Backend .env file not found!
    echo    Please run: copy academia-guardian-backend\.env.example academia-guardian-backend\.env
    echo    And fill in your Google OAuth credentials
    pause
    exit /b 1
)

if not exist "academia-guardian\.env" (
    echo ❌ Frontend .env file not found!
    echo    Please run: copy academia-guardian\.env.example academia-guardian\.env
    echo    And fill in your Google Client ID
    pause
    exit /b 1
)

echo ✅ Configuration files found
echo.

REM Start backend
echo 🔧 Starting backend server...
cd academia-guardian-backend
call npm install >nul 2>&1
start "Academia Guardian Backend" cmd /k "npm run dev"
echo ✅ Backend started
echo    Backend running at: http://localhost:3000
echo.

REM Wait for backend to start
timeout /t 2 /nobreak >nul

REM Start frontend
echo 🎨 Starting frontend server...
cd ..\academia-guardian
call npm install >nul 2>&1
start "Academia Guardian Frontend" cmd /k "npm run dev"
echo ✅ Frontend started
echo    Frontend running at: http://localhost:8080
echo.

echo ======================================
echo 🎉 Both servers are running!
echo ======================================
echo.
echo Frontend:  http://localhost:8080
echo Backend:   http://localhost:3000
echo.
echo Two new terminal windows have been opened.
echo Close them to stop the servers.
echo.
pause
