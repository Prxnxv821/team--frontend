import datetime
from typing import Optional, List
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from database import get_db
from models import Project, Inspection, Anomaly, AttendanceLog, Alert
from schemas import ProjectCreate, ProjectUpdate, AttendanceCreate
from ai_engine import run_isolation_forest_pipeline

router = APIRouter(prefix="/api/projects", tags=["projects"])


@router.get("")
def list_projects(
    state: Optional[str] = None,
    district: Optional[str] = None,
    scheme: Optional[str] = None,
    risk_category: Optional[str] = None,
    status: Optional[str] = None,
    search: Optional[str] = None,
    limit: int = 100,
    offset: int = 0,
    db: Session = Depends(get_db)
):
    query = db.query(Project)

    if state and state != "All":
        query = query.filter(Project.state == state)
    if district and district != "All":
        query = query.filter(Project.district == district)
    if scheme and scheme != "All":
        query = query.filter(Project.scheme == scheme)
    if risk_category and risk_category != "All":
        query = query.filter(Project.risk_category == risk_category)
    if status and status != "All":
        query = query.filter(Project.status == status)
    if search:
        search_fmt = f"%{search}%"
        query = query.filter(
            (Project.name.ilike(search_fmt)) |
            (Project.district.ilike(search_fmt)) |
            (Project.state.ilike(search_fmt)) |
            (Project.scheme.ilike(search_fmt))
        )

    total = query.count()
    projects = query.offset(offset).limit(limit).all()

    now = datetime.datetime.utcnow()
    results = []
    for p in projects:
        # Last completed inspection
        last_insp = (
            db.query(Inspection)
            .filter(Inspection.project_id == p.id, Inspection.status == "Completed")
            .order_by(Inspection.inspection_date.desc())
            .first()
        )
        
        days_since = (now - last_insp.inspection_date).days if last_insp else (now - p.created_at).days + 50
        anomaly_count = db.query(Anomaly).filter(Anomaly.project_id == p.id, Anomaly.status == "Open").count()
        alert_count = db.query(Alert).filter(Alert.project_id == p.id, Alert.resolved == False).count()

        results.append({
            "id": p.id,
            "name": p.name,
            "scheme": p.scheme,
            "organization_type": p.organization_type,
            "state": p.state,
            "district": p.district,
            "latitude": p.latitude,
            "longitude": p.longitude,
            "compliance_score": p.compliance_score,
            "risk_category": p.risk_category,
            "status": p.status,
            "capacity": p.capacity,
            "current_beneficiaries": p.current_beneficiaries,
            "contact_person": p.contact_person,
            "contact_phone": p.contact_phone,
            "created_at": p.created_at.isoformat(),
            "last_inspection_date": last_insp.inspection_date.isoformat() if last_insp else None,
            "days_since_inspection": days_since,
            "open_anomaly_count": anomaly_count,
            "open_alert_count": alert_count
        })

    return {
        "total": total,
        "projects": results
    }


@router.get("/{project_id}")
def get_project_detail(project_id: int, db: Session = Depends(get_db)):
    project = db.query(Project).filter(Project.id == project_id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    # Fetch 30-day attendance
    attendance_records = (
        db.query(AttendanceLog)
        .filter(AttendanceLog.project_id == project_id)
        .order_by(AttendanceLog.date.asc())
        .all()
    )

    # Fetch inspections
    inspections = (
        db.query(Inspection)
        .filter(Inspection.project_id == project_id)
        .order_by(Inspection.inspection_date.desc())
        .all()
    )

    # Fetch anomalies
    anomalies = (
        db.query(Anomaly)
        .filter(Anomaly.project_id == project_id)
        .order_by(Anomaly.detected_at.desc())
        .all()
    )

    # Fetch alerts
    alerts = (
        db.query(Alert)
        .filter(Alert.project_id == project_id)
        .order_by(Alert.created_at.desc())
        .all()
    )

    now = datetime.datetime.utcnow()
    last_insp = next((i for i in inspections if i.status == "Completed"), None)
    days_since = (now - last_insp.inspection_date).days if last_insp else (now - project.created_at).days + 50

    return {
        "project": {
            "id": project.id,
            "name": project.name,
            "scheme": project.scheme,
            "organization_type": project.organization_type,
            "state": project.state,
            "district": project.district,
            "latitude": project.latitude,
            "longitude": project.longitude,
            "compliance_score": project.compliance_score,
            "risk_category": project.risk_category,
            "status": project.status,
            "capacity": project.capacity,
            "current_beneficiaries": project.current_beneficiaries,
            "contact_person": project.contact_person,
            "contact_phone": project.contact_phone,
            "created_at": project.created_at.isoformat(),
            "days_since_inspection": days_since,
            "last_inspection_date": last_insp.inspection_date.isoformat() if last_insp else None
        },
        "attendance_history": [
            {
                "date": a.date.strftime("%d %b"),
                "expected": a.expected_beneficiaries,
                "actual": a.actual_attendance,
                "attendance_rate": round(a.actual_attendance / max(1, a.expected_beneficiaries) * 100, 1)
            } for a in attendance_records
        ],
        "inspections": [
            {
                "id": i.id,
                "date": i.inspection_date.strftime("%d %b %Y"),
                "pmu_team_name": i.pmu_team.name if i.pmu_team else "Zonal PMU",
                "checklist_score": i.checklist_score,
                "facility_rating": i.facility_rating,
                "notes": i.notes,
                "status": i.status,
                "geofence_matched": i.geofence_matched,
                "verified_beneficiaries": i.verified_beneficiaries,
                "verified_staff": i.verified_staff
            } for i in inspections
        ],
        "anomalies": [
            {
                "id": an.id,
                "anomaly_type": an.anomaly_type,
                "anomaly_score": an.anomaly_score,
                "explanation": an.explanation,
                "detected_at": an.detected_at.strftime("%d %b %Y, %H:%M"),
                "status": an.status
            } for an in anomalies
        ],
        "alerts": [
            {
                "id": al.id,
                "alert_type": al.alert_type,
                "severity": al.severity,
                "message": al.message,
                "created_at": al.created_at.strftime("%d %b %Y, %H:%M"),
                "resolved": al.resolved
            } for al in alerts
        ]
    }


@router.post("")
def create_project(payload: ProjectCreate, db: Session = Depends(get_db)):
    """
    Creates a new project / facility record in SQLite database.
    """
    new_proj = Project(
        name=payload.name,
        scheme=payload.scheme,
        organization_type=payload.organization_type,
        state=payload.state,
        district=payload.district,
        latitude=payload.latitude,
        longitude=payload.longitude,
        capacity=payload.capacity,
        current_beneficiaries=payload.current_beneficiaries,
        contact_person=payload.contact_person,
        contact_phone=payload.contact_phone,
        compliance_score=85.0,
        risk_category="Low",
        status="Active",
        created_at=datetime.datetime.utcnow()
    )
    db.add(new_proj)
    db.commit()
    db.refresh(new_proj)

    # Seed 14 initial attendance records
    now = datetime.datetime.utcnow()
    logs = [
        AttendanceLog(
            project_id=new_proj.id,
            date=now - datetime.timedelta(days=d),
            expected_beneficiaries=payload.capacity,
            actual_attendance=payload.current_beneficiaries
        ) for d in range(14, 0, -1)
    ]
    db.bulk_save_objects(logs)
    db.commit()

    return {"success": True, "id": new_proj.id, "message": f"Project '{new_proj.name}' successfully registered."}


@router.put("/{project_id}")
def update_project(project_id: int, payload: ProjectUpdate, db: Session = Depends(get_db)):
    proj = db.query(Project).filter(Project.id == project_id).first()
    if not proj:
        raise HTTPException(status_code=404, detail="Project not found")

    update_data = payload.dict(exclude_unset=True)
    for key, value in update_data.items():
        setattr(proj, key, value)

    db.commit()
    db.refresh(proj)
    return {"success": True, "message": f"Project #{project_id} updated successfully."}


@router.delete("/{project_id}")
def delete_project(project_id: int, db: Session = Depends(get_db)):
    proj = db.query(Project).filter(Project.id == project_id).first()
    if not proj:
        raise HTTPException(status_code=404, detail="Project not found")

    db.delete(proj)
    db.commit()
    return {"success": True, "message": f"Project #{project_id} successfully deleted."}


@router.post("/{project_id}/attendance")
def log_manual_attendance(project_id: int, payload: AttendanceCreate, db: Session = Depends(get_db)):
    proj = db.query(Project).filter(Project.id == project_id).first()
    if not proj:
        raise HTTPException(status_code=404, detail="Project not found")

    log_date = payload.date or datetime.datetime.utcnow()
    new_log = AttendanceLog(
        project_id=project_id,
        date=log_date,
        expected_beneficiaries=payload.expected_beneficiaries,
        actual_attendance=payload.actual_attendance
    )
    db.add(new_log)
    proj.current_beneficiaries = payload.actual_attendance
    db.commit()

    # Trigger Isolation Forest pipeline update
    run_isolation_forest_pipeline(db)

    return {
        "success": True,
        "message": f"Attendance log recorded for {proj.name}: {payload.actual_attendance}/{payload.expected_beneficiaries} beneficiaries."
    }


@router.get("/meta/filters")
def get_filters_metadata(db: Session = Depends(get_db)):
    states = [s[0] for s in db.query(Project.state).distinct().all()]
    schemes = [s[0] for s in db.query(Project.scheme).distinct().all()]
    districts = [d[0] for d in db.query(Project.district).distinct().all()]
    return {
        "states": sorted(states),
        "schemes": sorted(schemes),
        "districts": sorted(districts),
        "risk_categories": ["All", "High", "Medium", "Low"],
        "statuses": ["All", "Active", "Flagged", "Under Review", "Suspended"]
    }

