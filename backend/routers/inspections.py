import datetime
import math
import os
import uuid
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from sqlalchemy.orm import Session
from database import get_db
from models import Inspection, Project, Alert, Anomaly, PMUTeam
from schemas import InspectionCreate

router = APIRouter(prefix="/api/inspections", tags=["inspections"])

UPLOAD_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "uploads")
os.makedirs(UPLOAD_DIR, exist_ok=True)

@router.post("/upload-evidence")
async def upload_evidence_file(file: UploadFile = File(...)):
    """
    Accepts real photo / document uploads from field inspector's camera.
    """
    try:
        file_ext = os.path.splitext(file.filename)[1] or ".jpg"
        unique_name = f"evidence_{uuid.uuid4().hex[:10]}{file_ext}"
        file_path = os.path.join(UPLOAD_DIR, unique_name)
        
        contents = await file.read()
        with open(file_path, "wb") as f:
            f.write(contents)

        return {
            "success": True,
            "filename": unique_name,
            "url": f"/uploads/{unique_name}",
            "size_bytes": len(contents)
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to upload evidence: {str(e)}")


def calculate_distance_meters(lat1, lon1, lat2, lon2):
    """
    Haversine formula to compute distance in meters between two GPS coordinates.
    """
    R = 6371000  # radius of Earth in meters
    phi1 = math.radians(lat1)
    phi2 = math.radians(lat2)
    delta_phi = math.radians(lat2 - lat1)
    delta_lambda = math.radians(lon2 - lon1)

    a = math.sin(delta_phi / 2.0) ** 2 + \
        math.cos(phi1) * math.cos(phi2) * \
        math.sin(delta_lambda / 2.0) ** 2
    c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))

    return R * c

@router.get("")
def list_inspections(
    status: Optional[str] = None,
    pmu_team_id: Optional[int] = None,
    project_id: Optional[int] = None,
    limit: int = 50,
    db: Session = Depends(get_db)
):
    query = db.query(Inspection).join(Project, Inspection.project_id == Project.id)

    if status and status != "All":
        query = query.filter(Inspection.status == status)
    if pmu_team_id:
        query = query.filter(Inspection.pmu_team_id == pmu_team_id)
    if project_id:
        query = query.filter(Inspection.project_id == project_id)

    inspections = query.order_by(Inspection.inspection_date.desc()).limit(limit).all()

    results = []
    for i in inspections:
        results.append({
            "id": i.id,
            "project_id": i.project_id,
            "project_name": i.project.name,
            "scheme": i.project.scheme,
            "state": i.project.state,
            "district": i.project.district,
            "pmu_team_id": i.pmu_team_id,
            "pmu_team_name": i.pmu_team.name if i.pmu_team else "Central PMU",
            "inspection_date": i.inspection_date.strftime("%d %b %Y, %H:%M"),
            "geo_latitude": i.geo_latitude,
            "geo_longitude": i.geo_longitude,
            "geofence_matched": i.geofence_matched,
            "checklist_score": i.checklist_score,
            "facility_rating": i.facility_rating,
            "verified_beneficiaries": i.verified_beneficiaries,
            "verified_staff": i.verified_staff,
            "notes": i.notes,
            "evidence_path": i.evidence_path,
            "status": i.status
        })

    return results


@router.post("/submit")
def submit_inspection_report(payload: InspectionCreate, db: Session = Depends(get_db)):
    """
    Submits a completed mobile-style inspection report.
    Validates geofence, recalculates project compliance score, updates risk status, and logs audit trail.
    """
    project = db.query(Project).filter(Project.id == payload.project_id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    # Geofence validation (threshold: 500 meters from registered coordinates)
    distance = calculate_distance_meters(
        payload.geo_latitude, payload.geo_longitude,
        project.latitude, project.longitude
    )
    geofence_matched = distance <= 500.0

    # Calculate checklist score based on checked points
    points = [
        payload.beneficiaries_present,
        payload.staff_available,
        payload.facility_operational,
        payload.documents_available,
        payload.services_delivered
    ]
    computed_score = (sum(1 for p in points if p) / len(points)) * 100.0
    if payload.checklist_score > 0:
        computed_score = (computed_score + payload.checklist_score) / 2.0

    # Find existing scheduled inspection or create new completed one
    existing_scheduled = (
        db.query(Inspection)
        .filter(Inspection.project_id == payload.project_id, Inspection.status.in_(["Scheduled", "In Progress"]))
        .first()
    )

    if existing_scheduled:
        insp = existing_scheduled
        insp.geo_latitude = payload.geo_latitude
        insp.geo_longitude = payload.geo_longitude
        insp.geofence_matched = geofence_matched
        insp.checklist_score = round(computed_score, 1)
        insp.notes = payload.notes or "Field inspection submitted by PMU inspector."
        insp.evidence_path = payload.evidence_path or "evidence_geotag_photo_01.jpg"
        insp.verified_beneficiaries = payload.verified_beneficiaries
        insp.verified_staff = payload.verified_staff
        insp.facility_rating = payload.facility_rating
        insp.status = "Completed"
        insp.inspection_date = datetime.datetime.utcnow()
    else:
        insp = Inspection(
            project_id=payload.project_id,
            pmu_team_id=payload.pmu_team_id,
            inspection_date=datetime.datetime.utcnow(),
            geo_latitude=payload.geo_latitude,
            geo_longitude=payload.geo_longitude,
            geofence_matched=geofence_matched,
            checklist_score=round(computed_score, 1),
            notes=payload.notes or "Field inspection submitted by PMU inspector.",
            evidence_path=payload.evidence_path or "evidence_geotag_photo_01.jpg",
            verified_beneficiaries=payload.verified_beneficiaries,
            verified_staff=payload.verified_staff,
            facility_rating=payload.facility_rating,
            status="Completed"
        )
        db.add(insp)

    # Update Project Compliance Score and Risk Category
    # Weighted update: 60% new checklist score + 40% old compliance score
    old_comp = project.compliance_score or 75.0
    new_comp = round(0.6 * computed_score + 0.4 * old_comp, 1)
    project.compliance_score = new_comp
    project.current_beneficiaries = payload.verified_beneficiaries

    if computed_score >= 80.0:
        project.risk_category = "Low"
        project.status = "Active"
    elif computed_score >= 60.0:
        project.risk_category = "Medium"
        project.status = "Active"
    else:
        project.risk_category = "High"
        project.status = "Flagged"

    # Resolve active alerts for this project if verified satisfactorily
    if computed_score >= 70.0:
        alerts = db.query(Alert).filter(Alert.project_id == project.id, Alert.resolved == False).all()
        for a in alerts:
            a.resolved = True
        
        # Mark open anomalies as Resolved
        anomalies = db.query(Anomaly).filter(Anomaly.project_id == project.id, Anomaly.status == "Open").all()
        for an in anomalies:
            an.status = "Resolved"

    # Create completion alert
    success_alert = Alert(
        project_id=project.id,
        alert_type="Inspection Completed",
        severity="Low",
        message=f"Surprise physical inspection completed for {project.name}. Compliance updated to {new_comp}%. Geofence: {'Verified' if geofence_matched else 'Variance Detected'}.",
        created_at=datetime.datetime.utcnow(),
        resolved=True
    )
    db.add(success_alert)

    db.commit()

    # Record to Immutable Blockchain Ledger
    try:
        from routers.blockchain import add_blockchain_event
        add_blockchain_event(
            event_type="FIELD_INSPECTION_SUBMITTED",
            facility_name=project.name,
            inspector=str(payload.pmu_team_id) if payload.pmu_team_id else "PMU Field Auditor",
            details={
                "compliance_score": new_comp,
                "risk_category": project.risk_category,
                "geofence_matched": geofence_matched,
                "verified_beneficiaries": payload.verified_beneficiaries,
                "evidence_path": payload.evidence_path
            }
        )
    except Exception as be:
        print("Blockchain record error:", be)

    db.refresh(insp)

    return {
        "success": True,
        "inspection_id": insp.id,
        "project_id": project.id,
        "project_name": project.name,
        "new_compliance_score": new_comp,
        "new_risk_category": project.risk_category,
        "geofence_matched": geofence_matched,
        "distance_meters": round(distance, 1),
        "status": "Completed",
        "message": f"Inspection report submitted successfully. Compliance updated to {new_comp}%."
    }
