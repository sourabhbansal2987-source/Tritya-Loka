@echo off
echo =========================================================
echo   TRITYALOK - 3D Digital Twin & Indoor Navigation
echo   Techfest IIT Bombay - Namma Space 2026 (Round 2)
echo =========================================================
echo.

cd /d "%~dp0"

echo Starting FastAPI Backend (Port 8000)...
start "TrityaLok Backend" cmd /k "cd backend && python main.py"

timeout /t 2 /nobreak >nul

echo Starting Frontend Vite Dev Server (Port 5173)...
start "TrityaLok Frontend" cmd /k "cd frontend && npm run dev"

timeout /t 3 /nobreak >nul

echo Opening 3D Digital Twin in your browser...
start http://localhost:5173

echo.
echo =========================================================
echo   TRITYALOK is LIVE!
echo   - 3D Web App:     http://localhost:5173
echo   - Backend Docs:   http://localhost:8000/docs
echo =========================================================
echo.
