@echo off
TITLE DoSJE Smart Monitor - SIH 2026 Startup
echo ========================================================
echo   DoSJE SMART MONITOR: STARTING SERVICES
echo   Ministry of Social Justice & Empowerment (SIH 2026)
echo ========================================================
echo.

echo [1/2] Starting Python FastAPI Backend on port 8001...
start "DoSJE Backend (Port 8001)" cmd /k "cd backend && .venv\Scripts\activate && python -m uvicorn main:app --host 127.0.0.1 --port 8001"

echo [2/2] Starting React Vite Frontend on port 5173...
start "DoSJE Frontend (Port 5173)" cmd /k "cd frontend && npm run dev"

echo.
echo ========================================================
echo   Services successfully launched!
echo   - Web Application: http://localhost:5173/
echo   - Backend Swagger: http://127.0.0.1:8001/docs
echo ========================================================
pause
