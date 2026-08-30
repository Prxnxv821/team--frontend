import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from database import engine, Base
from seed_data import seed_database
from routers import (
    auth,
    projects,
    assignments,
    anomalies,
    monitoring,
    vc_verification,
    inspections,
    analytics,
    demo,
    blockchain,
    cctv,
    biometrics,
    copilot,
    grievances,
    security
)

# Ensure uploads directory exists
UPLOAD_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "uploads")
os.makedirs(UPLOAD_DIR, exist_ok=True)

# Initialize Database Schema & Seed Data
Base.metadata.create_all(bind=engine)
seed_database()

app = FastAPI(
    title="DoSJE Smart Monitor API",
    description="Centralized Real-Time Monitoring, Surprise Inspection & Governance Platform — Ministry of Social Justice & Empowerment (DoSJE), Government of India",
    version="1.0.0"
)

# Mount Static Uploads Directory
app.mount("/uploads", StaticFiles(directory=UPLOAD_DIR), name="uploads")


# CORS Middleware (Allows React frontend connection)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register API Routers
app.include_router(auth.router)
app.include_router(auth.direct_router)
app.include_router(projects.router)
app.include_router(assignments.router)
app.include_router(anomalies.router)
app.include_router(monitoring.router)
app.include_router(cctv.router)
app.include_router(cctv.direct_router)
app.include_router(vc_verification.router)
app.include_router(inspections.router)
app.include_router(analytics.router)
app.include_router(demo.router)
app.include_router(blockchain.router)
app.include_router(biometrics.router)
app.include_router(biometrics.direct_router)
app.include_router(copilot.router)
app.include_router(copilot.direct_router)
app.include_router(grievances.router)
app.include_router(security.router)

@app.get("/")
def root():
    return {
        "platform": "DoSJE Smart Monitor",
        "tagline": "Monitor. Detect. Verify. Govern.",
        "ministry": "Ministry of Social Justice & Empowerment (DoSJE), Government of India",
        "jurisdiction": "National Surveillance & Vigilance Authority",
        "status": "Operational",
        "docs_url": "/docs"
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
