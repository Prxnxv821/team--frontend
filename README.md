# 🏛️ DoSJE Smart Monitor
### Centralized Real-Time Monitoring, Surprise Inspection & Governance Platform
**Tagline:** *« Monitor. Detect. Verify. Govern. »*

---

## 🏆 Smart India Hackathon (SIH) 2026
- **Problem Statement ID:** `26095`
- **Ministry / Department:** Ministry of Social Justice & Empowerment (DoSJE)
- **Domain:** GovTech, Anti-Fraud Surveillance, Automated Inspection Governance, AI Outlier Analytics

---

## 🎯 Primary Product Story & Governance Loop
The entire platform communicates one unified, transparent governance lifecycle:

$$\mathbf{MONITOR} \;\boldsymbol{👁️} \longrightarrow \mathbf{DETECT} \;\boldsymbol{🧠} \longrightarrow \mathbf{FLAG} \;\boldsymbol{🚨} \longrightarrow \mathbf{ASSIGN} \;\boldsymbol{🎲} \longrightarrow \mathbf{INSPECT} \;\boldsymbol{📍} \longrightarrow \mathbf{VERIFY} \;\boldsymbol{📋} \longrightarrow \mathbf{GOVERN} \;\boldsymbol{🏛️}$$

1. **MONITOR 👁️**: Continuous telemetry tracking of 75+ institutions across 15+ Indian states, daily biometric logs, and simulated CCTV feeds.
2. **DETECT 🧠**: Scikit-Learn **Isolation Forest** unsupervised machine learning identifies anomalies (attendance drops, robotic zero-variance logs, compliance slide, overdue audit gaps).
3. **FLAG 🚨**: Real-time automated risk categorization (Low 🟢, Medium 🟡, High Risk 🔴) with instant governance alerts dispatched to the central desk.
4. **ASSIGN 🎲**: Transparent, anti-collusion **Weighted Random Assignment** of PMU Zonal Teams with mathematical score explainability.
5. **INSPECT 📍**: Mobile field inspection interface with **auto GPS Geofence validation (±12m)**, 5-point compliance checklist, and encrypted photo evidence attachment.
6. **VERIFY 📋**: Direct surprise face-to-face video verification simulation with resident beneficiaries and staff to verify physical presence.
7. **GOVERN 🏛️**: National & state KPI rollups, 6-month compliance trajectory tracking, and instant CSV/PDF reporting for parliamentary oversight.

---

## 💻 Technology Stack

| Layer | Technology | Key Capabilities |
| :--- | :--- | :--- |
| **Frontend** | React 18, Vite, Tailwind CSS, Lucide Icons, Recharts, React-Leaflet / OpenStreetMap, HTML5 QR-Code Scanner, Web Speech API (Voice-to-Text), WebRTC & MediaDevices, Canvas Confetti | Modular, ultra-responsive UI, geospatial mapping, real-time feedback, interactive dashboarding |
| **Backend** | Python 3.11, FastAPI, SQLite (Relational), SQLAlchemy ORM, Pydantic v2, ReportLab (PDF Generation), Scikit-Learn (Isolation Forest), Cryptographic SHA-256 Merkle Ledger | High-performance async API, robust ORM, forensic audit trails, automated PDF reporting |
| **Machine Learning** | Scikit-Learn | Multi-variate Outlier Isolation Forest Pipeline (`[attendance_drop, inverse_variance, days_since_inspection, compliance_deficit, alert_count]`) |
| **Blockchain** | Immutable Ledger | Cryptographic SHA-256 Merkle Block Ledger with Digital Validator Seals for anti-tampering inspection records |
| **Computer Vision** | OpenCV / WebRTC | Real-time AI Face & Person Detection Bounding Boxes and Audio Frequency Waveforms on live streams |

---

## 🔐 Demo Roles & 1-Click Access

| Role | Demo Email | Password | Primary Scope |
| :--- | :--- | :--- | :--- |
| 🏛️ **DoSJE Official** | `official@dosje.gov.in` | `demo123` | National Overview, AI Anomalies, Smart Assignment, Alerts, Governance Analytics |
| 👮 **PMU Team** | `pmu@dosje.gov.in` | `demo123` | Assigned Audits, Mobile Inspection App, Geo-Tagging, Evidence Capture |
| 📍 **State Authority** | `state@dosje.gov.in` | `demo123` | Regional Centers (Maharashtra), Local Compliance, District Breakdown |

*The login screen includes **3 large 1-Click Demo Access buttons** for instant judge review.*

---

## 🚀 Quick Setup & Offline Startup

The application is completely self-contained and operates **100% offline** without any external cloud or API dependencies.

### 1. Prerequisites
- Python 3.10+ / 3.11+
- Node.js 18+ / npm

### 2. Backend Startup
```bash
# Navigate to backend directory
cd backend

# Create virtual environment & activate
python -m venv .venv
# On Windows PowerShell:
.venv\Scripts\Activate.ps1
# On Linux/macOS:
source .venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Start FastAPI server
uvicorn main:app --host 127.0.0.1 --port 8001 --reload
```
*Backend API is accessible at: `http://127.0.0.1:8001` (Interactive Swagger Docs at `http://127.0.0.1:8001/docs`)*

### 3. Frontend Startup
```bash
# In a separate terminal, navigate to frontend directory
cd frontend

# Install npm dependencies
npm install

# Start Vite dev server
npm run dev
```
*Frontend application is accessible at: `http://localhost:5173/`*

---

## 🎬 2-Minute Demo Presentation Script for SIH Judges

```
1. DEMO LOGIN:
   • Open http://localhost:5173/
   • Highlight SIH 2026 Problem Statement 26095 branding.
   • Click "Enter as DoSJE Official" (1-click access).

2. OVERVIEW DASHBOARD:
   • Showcase the 5 Executive Stat Cards.
   • Emphasize the KEY OUTCOME metric: "Proxy-Functioning Cases Reduced: 15".
   • Show the Geographic State Distribution and Live Alert Feed.

3. AI ANOMALY SURVEILLANCE:
   • Navigate to "AI Anomaly Analytics".
   • Showcase the 4 deliberate flagged case studies:
     - Case 1: Proxy Functioning (Aastha IRCA Centre, Lucknow - 70% drop, 68 days uninspected)
     - Case 2: Ghost Attendance / Zero Variance (Jagriti Special School, Pune - flat 45/45)
     - Case 3: Continuous Deterioration (Sanjeevani Care Home, Patna - 88% -> 38%)
     - Case 4: Long Inspection Gap (Prerna Skill Institute, Jaipur - 95 days overdue)
   • Show the Recharts Multi-Variate Scatter Plot.
   • Click on any flagged facility to expand the transparent "Why did AI flag this?" card.

4. 2-MINUTE DEMO SCENARIO MODE:
   • Click the prominent glowing button "🎬 RUN DEMO SCENARIO" in the top header.
   • Click "Step-by-Step Interactive Demo" or "⚡ Auto-Play Full 2-Min Demo":
     - Step 1: Slashes attendance on Aastha IRCA Centre.
     - Step 2: Isolation Forest triggers and scores outlier.
     - Step 3: Upgrades risk category to HIGH RISK.
     - Step 4: Dispatches real-time Critical Governance Alert.
     - Step 5: AI recommends immediate surprise inspection.
     - Step 6: Anti-bias weighted random algorithm assigns PMU Team North-1 with score breakdown.
     - Step 7: Dispatches mobile field inspection checklist.
     - Step 8: Submits verified geo-tagged report with 12m GPS geofence match & photo evidence.
     - Step 9: Restores compliance to 88%, resolves alerts, and completes the governance loop!

5. SURPRISE VC & CCTV SIMULATIONS:
   • Demonstrate "Live Monitoring" with 4 switchable camera zones and AI headcount detection.
   • Demonstrate "Random VC Verification" and trigger a surprise video call check.

6. GOVERNANCE REPORT EXPORT:
   • Navigate to "Analytics & Governance".
   • Click "📥 Export CSV Report" to download the live compliance dataset.
```

---

## 🤖 AI Engine Specifications (`backend/ai_engine.py`)

- **Model:** `sklearn.ensemble.IsolationForest`
- **Contamination:** 18%
- **Estimators:** 100 Trees
- **Feature Vector:**
  1. `attendance_drop_pct`: 14-day delta vs historical baseline.
  2. `attendance_variance_inverse`: $1 / (\sigma + 0.1)$ to detect flat-line forged logs.
  3. `days_since_inspection`: Elapsed days since last physical audit.
  4. `compliance_inverse`: $100.0 - \text{score}$.
  5. `active_alert_count`: Unresolved deficiency notices.
- **Explainability:** Translates vector outliers into auditable natural language for ministry executives.

---

## 📦 Project Directory Structure

```
c:/Users/Pranav/Desktop/team/
├── backend/
│   ├── .venv/                      # Python virtual environment
│   ├── routers/
│   │   ├── auth.py                 # Demo role authentication
│   │   ├── projects.py             # Project CRUD & multi-facet filters
│   │   ├── assignments.py          # Anti-bias weighted random assignment
│   │   ├── anomalies.py            # Isolation Forest anomaly scoring
│   │   ├── monitoring.py           # Simulated CCTV feeds & live alerts
│   │   ├── vc_verification.py      # Surprise VC verification simulator
│   │   ├── inspections.py          # Mobile inspection submission & geofencing
│   │   ├── analytics.py            # KPIs, compliance trends, CSV export
│   │   └── demo.py                 # Interactive 9-step demo scenario API
│   ├── services/
│   │   └── assignment_service.py   # Mathematical priority & PMU selector
│   ├── database.py                 # SQLite SQLAlchemy engine
│   ├── models.py                   # Relational ORM models
│   ├── schemas.py                  # Pydantic v2 data schemas
│   ├── ai_engine.py                # Scikit-learn Isolation Forest pipeline
│   ├── seed_data.py                # 75-project synthetic dataset generator
│   ├── test_backend.py             # Automated backend test suite
│   ├── dosje_monitor.db            # Initialized SQLite database
│   ├── requirements.txt            # Pinned backend dependencies
│   └── main.py                     # FastAPI application entrypoint
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── layout/
│   │   │   │   ├── Header.jsx      # Top branding, role switcher & alerts bell
│   │   │   │   └── Sidebar.jsx     # 8 core navigation modules & badges
│   │   │   ├── auth/
│   │   │   │   └── DemoLogin.jsx   # 3 1-Click Role Login buttons
│   │   │   ├── overview/
│   │   │   │   └── OverviewDashboard.jsx  # 5 Stat cards & state distribution
│   │   │   ├── projects/
│   │   │   │   └── ProjectMonitoring.jsx  # Search, filters & 30-day drawer
│   │   │   ├── assignments/
│   │   │   │   └── SmartAssignment.jsx    # Priority queue & AI assign modal
│   │   │   ├── ai_analytics/
│   │   │   │   └── AIAnomalyAnalytics.jsx # Scatter plot & 4 case studies
│   │   │   ├── monitoring/
│   │   │   │   └── LiveMonitoring.jsx     # 4-camera CCTV simulation room
│   │   │   ├── vc_verification/
│   │   │   │   └── VCVerification.jsx     # Surprise video call simulator
│   │   │   ├── inspections/
│   │   │   │   └── MobileInspectionReport.jsx # Mobile field inspector app
│   │   │   ├── analytics/
│   │   │   │   └── GovernanceAnalytics.jsx    # Recharts trends & export suite
│   │   │   └── demo/
│   │   │       └── DemoScenarioModal.jsx  # 9-step 2-minute scenario modal
│   │   ├── services/
│   │   │   └── api.js              # Fetch client connecting to FastAPI
│   │   ├── App.jsx                 # Main state & role routing container
│   │   ├── main.jsx                # React DOM entry
│   │   └── index.css               # GovTech styling & scanline effects
│   ├── index.html                  # HTML entry with Inter font & metadata
│   ├── tailwind.config.js          # Deep navy GovTech color palette
│   ├── vite.config.js              # Vite server & API proxy configuration
│   └── package.json                # React, Lucide, Recharts dependencies
│
└── README.md                       # Master project documentation
```

---
*Built with ❤️ for Smart India Hackathon (SIH) 2026 | Ministry of Social Justice & Empowerment*
