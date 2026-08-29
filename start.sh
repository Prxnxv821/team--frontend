#!/usr/bin/env bash
echo "========================================================"
echo "  DoSJE SMART MONITOR: STARTING PRODUCTION SERVICES"
echo "  Ministry of Social Justice & Empowerment (SIH 2026)"
echo "========================================================"

# Start backend
cd backend
source .venv/bin/activate || python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt reportlab pillow
python3 -m uvicorn main:app --host 0.0.0.0 --port 8001 &
BACKEND_PID=$!
cd ..

# Start frontend
cd frontend
npm install
npm run dev -- --host 0.0.0.0 &
FRONTEND_PID=$!
cd ..

echo "Services started. Backend PID: $BACKEND_PID, Frontend PID: $FRONTEND_PID"
echo "Access App at: http://localhost:5173/"
wait
