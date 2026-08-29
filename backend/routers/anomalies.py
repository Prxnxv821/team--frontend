import datetime
from typing import Optional
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from database import get_db
from models import Anomaly, Project, AttendanceLog, Inspection
from ai_engine import run_isolation_forest_pipeline, extract_project_features

router = APIRouter(prefix="/api/anomalies", tags=["anomalies"])

@router.get("")
def get_anomalies(
    anomaly_type: Optional[str] = None,
    risk_category: Optional[str] = None,
    state: Optional[str] = None,
    db: Session = Depends(get_db)
):
    query = db.query(Anomaly).join(Project, Anomaly.project_id == Project.id).filter(Anomaly.status == "Open")

    if anomaly_type and anomaly_type != "All":
        query = query.filter(Anomaly.anomaly_type == anomaly_type)
    if risk_category and risk_category != "All":
        query = query.filter(Project.risk_category == risk_category)
    if state and state != "All":
        query = query.filter(Project.state == state)

    anomalies = query.order_by(Anomaly.anomaly_score.asc()).all()

    results = []
    now = datetime.datetime.utcnow()
    for a in anomalies:
        p = a.project
        # Get metrics
        last_insp = (
            db.query(Inspection)
            .filter(Inspection.project_id == p.id, Inspection.status == "Completed")
            .order_by(Inspection.inspection_date.desc())
            .first()
        )
        days_since = (now - last_insp.inspection_date).days if last_insp else (now - p.created_at).days + 50

        # Recent 7-day attendance vs first 14-day
        logs = db.query(AttendanceLog).filter(AttendanceLog.project_id == p.id).order_by(AttendanceLog.date.asc()).all()
        drop_pct = 0.0
        if len(logs) >= 14:
            first_avg = sum(l.actual_attendance for l in logs[:14]) / 14.0
            last_avg = sum(l.actual_attendance for l in logs[-7:]) / 7.0
            if first_avg > 0:
                drop_pct = max(0.0, (first_avg - last_avg) / first_avg * 100.0)

        results.append({
            "id": a.id,
            "project_id": p.id,
            "project_name": p.name,
            "scheme": p.scheme,
            "state": p.state,
            "district": p.district,
            "organization_type": p.organization_type,
            "anomaly_score": a.anomaly_score,
            "anomaly_type": a.anomaly_type,
            "explanation": a.explanation,
            "risk_category": p.risk_category,
            "compliance_score": p.compliance_score,
            "days_since_inspection": days_since,
            "attendance_drop_pct": round(drop_pct, 1),
            "current_beneficiaries": p.current_beneficiaries,
            "capacity": p.capacity,
            "detected_at": a.detected_at.strftime("%d %b %Y, %H:%M"),
            "status": a.status
        })

    return {
        "count": len(results),
        "anomalies": results
    }


@router.post("/run")
def trigger_ai_pipeline(db: Session = Depends(get_db)):
    results = run_isolation_forest_pipeline(db)
    return {
        "success": True,
        "message": f"Isolation Forest executed across {len(db.query(Project).all())} projects. {len(results)} anomalies identified.",
        "anomalies_detected": len(results),
        "data": results
    }


@router.get("/scatter-data")
def get_scatter_chart_data(db: Session = Depends(get_db)):
    """
    Returns pre-formatted scatter plot data for Recharts.
    X-axis: Days Since Inspection
    Y-axis: Attendance Drop %
    Z-size: Risk Index
    Color: Risk Category (Green=Compliant/Low, Yellow=Medium, Red=High Risk)
    """
    projects = db.query(Project).all()
    now = datetime.datetime.utcnow()
    points = []

    for p in projects:
        last_insp = (
            db.query(Inspection)
            .filter(Inspection.project_id == p.id, Inspection.status == "Completed")
            .order_by(Inspection.inspection_date.desc())
            .first()
        )
        days_since = (now - last_insp.inspection_date).days if last_insp else (now - p.created_at).days + 50

        logs = db.query(AttendanceLog).filter(AttendanceLog.project_id == p.id).order_by(AttendanceLog.date.asc()).all()
        drop_pct = 0.0
        if len(logs) >= 14:
            first_avg = sum(l.actual_attendance for l in logs[:14]) / 14.0
            last_avg = sum(l.actual_attendance for l in logs[-7:]) / 7.0
            if first_avg > 0:
                drop_pct = max(0.0, (first_avg - last_avg) / first_avg * 100.0)

        anomaly_record = db.query(Anomaly).filter(Anomaly.project_id == p.id, Anomaly.status == "Open").first()
        anomaly_score = anomaly_record.anomaly_score if anomaly_record else 0.15

        points.append({
            "id": p.id,
            "name": p.name,
            "scheme": p.scheme,
            "state": p.state,
            "district": p.district,
            "days_since_inspection": days_since,
            "attendance_drop_pct": round(drop_pct, 1),
            "compliance_score": p.compliance_score,
            "risk_category": p.risk_category,
            "is_anomaly": anomaly_record is not None,
            "anomaly_type": anomaly_record.anomaly_type if anomaly_record else "Normal Pattern",
            "anomaly_score": round(anomaly_score, 3)
        })

    return points
