import datetime
import random
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
from models import Alert, Project

router = APIRouter(prefix="/api/monitoring", tags=["monitoring"])

@router.get("/cctv-feeds")
def get_cctv_simulation_feeds(project_id: int = None, db: Session = Depends(get_db)):
    """
    Returns simulated CCTV surveillance feeds across project zones.
    """
    if project_id:
        project = db.query(Project).filter(Project.id == project_id).first()
    else:
        # Default to a high-risk flagged project for demonstration
        project = db.query(Project).filter(Project.risk_category == "High").first()
        if not project:
            project = db.query(Project).first()

    camera_types = [
        {"id": "CAM-01", "name": "Main Gate & Reception", "type": "Main Entrance", "status": "LIVE", "person_count": 4, "last_motion": "Just now", "alert": None},
        {"id": "CAM-02", "name": "Vocational Training Hall", "type": "Training Center", "status": "LIVE", "person_count": 12, "last_motion": "2 mins ago", "alert": None},
        {"id": "CAM-03", "name": "Community Dining & Activity", "type": "Activity Hall", "status": "WARNING", "person_count": 0, "last_motion": "45 mins ago", "alert": "Unusual Inactivity during Scheduled Lunch Hours"},
        {"id": "CAM-04", "name": "Classroom / Rehabilitation Ward", "type": "Classroom", "status": "LIVE", "person_count": 8, "last_motion": "Just now", "alert": None}
    ]

    return {
        "project": {
            "id": project.id,
            "name": project.name,
            "scheme": project.scheme,
            "state": project.state,
            "district": project.district,
            "risk_category": project.risk_category
        },
        "system_status": "Operational",
        "last_synced": datetime.datetime.utcnow().strftime("%d %b %Y, %H:%M:%S UTC"),
        "feeds": camera_types
    }


@router.get("/alerts")
def get_live_alerts(limit: int = 20, resolved: bool = False, db: Session = Depends(get_db)):
    query = db.query(Alert).join(Project, Alert.project_id == Project.id)
    if not resolved:
        query = query.filter(Alert.resolved == False)
    
    alerts = query.order_by(Alert.created_at.desc()).limit(limit).all()

    return [
        {
            "id": a.id,
            "project_id": a.project_id,
            "project_name": a.project.name,
            "state": a.project.state,
            "district": a.project.district,
            "alert_type": a.alert_type,
            "severity": a.severity,
            "message": a.message,
            "created_at": a.created_at.strftime("%d %b, %H:%M"),
            "resolved": a.resolved
        } for a in alerts
    ]


@router.post("/alerts/{alert_id}/resolve")
def resolve_alert(alert_id: int, db: Session = Depends(get_db)):
    alert = db.query(Alert).filter(Alert.id == alert_id).first()
    if not alert:
        raise HTTPException(status_code=404, detail="Alert not found")
    alert.resolved = True
    db.commit()
    return {"success": True, "message": f"Alert #{alert_id} marked as resolved."}
