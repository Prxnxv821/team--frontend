# 🚀 DoSJE Smart Monitor: Complete Production Deployment Guide
**Smart India Hackathon (SIH) 2026 • Problem Statement 26095**  
**Ministry of Social Justice & Empowerment (DoSJE)**

---

## 📋 Overview of Deployment Methods

| Method | Best For | Estimated Setup Time | Requirements |
| :--- | :--- | :--- | :--- |
| **1. Docker & Docker Compose** | Any Cloud VM / Docker Desktop | 2 minutes | Docker & Docker Compose |
| **2. Free Cloud (Render + Vercel)** | Free public live URL for judges | 5 minutes | GitHub Account |
| **3. Cloud VM (AWS / GCP / DigitalOcean)** | Government cloud or production server | 5 minutes | Linux VM (Ubuntu 22.04+) |
| **4. Instant Local Run (Windows / Mac)** | Offline presentation / Hackathon booth | 10 seconds | Python 3.11 & Node.js |

---

## 🐳 Method 1: Docker Compose Deployment (Recommended)

Both Frontend and Backend are fully containerized with multi-stage builds and Nginx reverse proxy.

### Step 1: Clone Repository
```bash
git clone https://github.com/your-org/dosje-smart-monitor.git
cd dosje-smart-monitor
```

### Step 2: Build & Start Containers
```bash
docker compose up --build -d
```

### Step 3: Access Application
- **Web Application**: `http://localhost/` (Port 80)
- **Backend API Docs**: `http://localhost:8001/docs`

---

## ☁️ Method 2: Deploy for Free on Cloud (Render + Vercel)

### Part A: Deploy Backend on Render.com
1. Go to [Render.com](https://render.com) and create a **New Web Service**.
2. Connect your GitHub repository and select the `backend` folder as the Root Directory.
3. Configure settings:
   - **Environment**: `Python 3`
   - **Build Command**: `pip install -r requirements.txt reportlab pillow`
   - **Start Command**: `uvicorn main:app --host 0.0.0.0 --port $PORT`
4. Click **Deploy**. Render will generate a live backend URL (e.g. `https://dosje-api.onrender.com`).

### Part B: Deploy Frontend on Vercel
1. Go to [Vercel.com](https://vercel.com) and click **Add New Project**.
2. Import your GitHub repository and set Root Directory to `frontend`.
3. Add Environment Variable:
   - `VITE_API_URL`: `https://dosje-api.onrender.com/api`
4. Click **Deploy**. Vercel will build and generate your public live URL (e.g. `https://dosje-smart-monitor.vercel.app`).

---

## 🖥️ Method 3: Deploy on Ubuntu / Linux Cloud VM (AWS / GCP / Azure)

```bash
# 1. Update packages
sudo apt update && sudo apt install -y python3-pip python3-venv nodejs npm git

# 2. Clone repository
git clone https://github.com/your-org/dosje-smart-monitor.git
cd dosje-smart-monitor

# 3. Make start script executable and run
chmod +x start.sh
./start.sh
```

---

## ⚡ Method 4: Local Demonstration Run (Instant)

### On Windows:
Double-click `start.bat` in the root folder. Both Backend and Frontend will automatically start in separate terminal windows.

### Manual Local Commands:
```bash
# Terminal 1: Backend
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt reportlab pillow
python -m uvicorn main:app --host 127.0.0.1 --port 8001

# Terminal 2: Frontend
cd frontend
npm install
npm run dev
```

---

## 🔑 Production Credentials for Demo

| Role | Email | Password |
| :--- | :--- | :--- |
| 🏛️ **DoSJE Official** | `official@dosje.gov.in` | `demo123` |
| 👮 **PMU Field Team** | `pmu@dosje.gov.in` | `demo123` |
| 📍 **State Authority** | `state@dosje.gov.in` | `demo123` |

---

## 📞 Support & Verification
- Test all API endpoints: `http://localhost:8001/docs`
- Verify Blockchain Ledger integrity: `GET http://localhost:8001/api/blockchain/verify`
- Download official PDF audit: `GET http://localhost:8001/api/analytics/export/pdf`
