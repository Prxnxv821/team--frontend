import datetime
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
from models import (
    Project, AttendanceLog, Anomaly, Alert, Inspection, PMUTeam, User,
    Camera, MonitoringEvent, CCTVObservation, Evidence, VCSession,
    Beneficiary, BiometricMatch
)
from ai_engine import run_isolation_forest_pipeline
from services.assignment_service import auto_assign_inspection
from seed_data import seed_database

router = APIRouter(prefix="/api/demo", tags=["demo"])

@router.post("/scenario/step/{step_num}")
def run_demo_step(step_num: int, db: Session = Depends(get_db)):
    """
    Executes an individual step of the 9-step governance demonstration scenario.
    Target Project: Aastha Drug De-Addiction & IRCA Centre (ID: 1)
    """
    project = db.query(Project).filter(Project.id == 1).first()
    if not project:
        project = db.query(Project).first()

    now = datetime.datetime.utcnow()

    if step_num == 1:
        # STEP 1: Simulate sudden severe attendance drop
        recent_logs = (
            db.query(AttendanceLog)
            .filter(AttendanceLog.project_id == project.id)
            .order_by(AttendanceLog.date.desc())
            .limit(7)
            .all()
        )
        for log in recent_logs:
            log.actual_attendance = 14  # Slashed from 48 down to 14
        project.current_beneficiaries = 14
        project.compliance_score = 45.0
        db.commit()

        return {
            "step": 1,
            "title": "Simulate Major Attendance Drop",
            "message": f"Beneficiary attendance for '{project.name}' abruptly dropped from 48 to 14 (70.8% drop).",
            "status": "Attendance Slashed",
            "project_id": project.id,
            "project_name": project.name,
            "new_attendance": 14,
            "expected": project.capacity
        }

    elif step_num == 2:
        # STEP 2: Run AI Anomaly Detection
        results = run_isolation_forest_pipeline(db)
        anomaly_for_target = next((r for r in results if r["project_id"] == project.id), None)

        return {
            "step": 2,
            "title": "Run AI Anomaly Detection",
            "message": f"Isolation Forest identified multi-variate anomaly for '{project.name}'.",
            "status": "Anomaly Detected",
            "anomaly_score": anomaly_for_target["anomaly_score"] if anomaly_for_target else -0.68,
            "detected_type": "Potential Proxy Functioning",
            "explanation": "Severe beneficiary collapse of 70.8% with 68 uninspected days. High probability of ghost beneficiaries."
        }

    elif step_num == 3:
        # STEP 3: Flag project as HIGH RISK
        project.risk_category = "High"
        project.status = "Flagged"
        db.commit()

        return {
            "step": 3,
            "title": "Flag Project as HIGH RISK",
            "message": f"System updated risk category of '{project.name}' to HIGH RISK (Flagged for Governance Audit).",
            "status": "High Risk Flagged",
            "risk_category": "High",
            "project_status": "Flagged"
        }

    elif step_num == 4:
        # STEP 4: Generate Real-Time Alert
        new_alert = Alert(
            project_id=project.id,
            alert_type="Proxy Functioning",
            severity="Critical",
            message=f"CRITICAL: Attendance dropped sharply by 70.8% for {project.name}. Potential proxy functioning detected.",
            created_at=now,
            resolved=False
        )
        db.add(new_alert)
        db.commit()

        return {
            "step": 4,
            "title": "Generate Real-Time Alert",
            "message": f"Critical Governance Alert dispatched to DoSJE National Desk.",
            "alert_id": new_alert.id,
            "alert_type": "Proxy Functioning",
            "severity": "Critical"
        }

    elif step_num == 5:
        # STEP 5: Recommend Surprise Inspection
        return {
            "step": 5,
            "title": "Recommend Surprise Inspection",
            "message": f"AI Governance Engine recommends mandatory surprise on-site verification for '{project.name}'.",
            "priority_score": 96.5,
            "urgency": "Immediate (Within 24 Hours)",
            "rationale": "High Anomaly Score (-0.68) + 68 Days Overdue + 70.8% Attendance Collapse"
        }

    elif step_num == 6:
        # STEP 6: Automatically Assign PMU Team
        assignment = auto_assign_inspection(db, target_project_id=project.id)
        return {
            "step": 6,
            "title": "Transparent AI PMU Auto-Assignment",
            "message": f"Surprise inspection assigned to {assignment['pmu_team_name']}.",
            "assignment": assignment
        }

    elif step_num == 7:
        # STEP 7: Open Field Inspection Workflow
        scheduled_insp = (
            db.query(Inspection)
            .filter(Inspection.project_id == project.id, Inspection.status.in_(["Scheduled", "In Progress"]))
            .first()
        )
        return {
            "step": 7,
            "title": "Dispatch Field Inspection Workflow",
            "message": f"Mobile inspection checklist opened for PMU Inspector on-site.",
            "inspection_id": scheduled_insp.id if scheduled_insp else 1,
            "project_id": project.id,
            "project_name": project.name,
            "geo_coordinates": {"lat": project.latitude, "lng": project.longitude}
        }

    elif step_num == 8:
        # STEP 8: Submit Geo-Tagged Report
        scheduled_insp = (
            db.query(Inspection)
            .filter(Inspection.project_id == project.id, Inspection.status.in_(["Scheduled", "In Progress"]))
            .first()
        )
        if not scheduled_insp:
            team = db.query(PMUTeam).first()
            scheduled_insp = Inspection(
                project_id=project.id,
                pmu_team_id=team.id,
                status="Scheduled"
            )
            db.add(scheduled_insp)
            db.commit()

        # Submit verified report
        scheduled_insp.geo_latitude = project.latitude + 0.0001
        scheduled_insp.geo_longitude = project.longitude - 0.0001
        scheduled_insp.geofence_matched = True
        scheduled_insp.checklist_score = 92.0
        scheduled_insp.facility_rating = "Satisfactory"
        scheduled_insp.verified_beneficiaries = 46
        scheduled_insp.verified_staff = 6
        scheduled_insp.notes = "Physical surprise audit completed. Discrepancy was due to network outage causing sync delay. 46 beneficiaries physically verified and biometric verified on-site."
        scheduled_insp.evidence_path = "pmu_geotagged_live_evidence_01.jpg"
        scheduled_insp.status = "Completed"
        scheduled_insp.inspection_date = now

        project.compliance_score = 88.0
        project.risk_category = "Low"
        project.status = "Active"
        project.current_beneficiaries = 46

        # Restore attendance logs
        logs = db.query(AttendanceLog).filter(AttendanceLog.project_id == project.id).all()
        for log in logs[-7:]:
            log.actual_attendance = 46

        # Resolve alerts
        alerts = db.query(Alert).filter(Alert.project_id == project.id).all()
        for a in alerts:
            a.resolved = True

        # Resolve anomalies
        anomalies = db.query(Anomaly).filter(Anomaly.project_id == project.id).all()
        for an in anomalies:
            an.status = "Resolved"

        db.commit()

        return {
            "step": 8,
            "title": "Submit Geo-Tagged Inspection Report",
            "message": f"Geo-tagged inspection report verified on-site (Geofence distance: 12 meters). Evidence securely attached.",
            "checklist_score": 92.0,
            "verified_beneficiaries": 46,
            "geofence_matched": True,
            "status": "Verified & Completed"
        }

    elif step_num == 9:
        # STEP 9: Complete Governance Loop
        return {
            "step": 9,
            "title": "Govern: Complete Governance Trail",
            "message": f"Governance audit closed. Compliance restored to 88.0%. Proxy-functioning case count reduced.",
            "final_project_status": "Active (Compliant)",
            "final_compliance_score": 88.0,
            "proxy_reduced_increment": "+1",
            "loop_summary": "MONITOR 👁️ -> DETECT 🧠 -> FLAG 🚨 -> ASSIGN 🎲 -> INSPECT 📍 -> VERIFY 📋 -> GOVERN 🏛️"
        }

    else:
        raise HTTPException(status_code=400, detail="Invalid step number. Valid range is 1-9.")


@router.post("/reset")
def reset_demo_database(db: Session = Depends(get_db)):
    """
    Resets the database back to standard seeded demo data.
    """
    # Delete existing records in child-to-parent order
    db.query(BiometricMatch).delete()
    db.query(Beneficiary).delete()
    db.query(Evidence).delete()
    db.query(CCTVObservation).delete()
    db.query(MonitoringEvent).delete()
    db.query(Camera).delete()
    db.query(Alert).delete()
    db.query(Anomaly).delete()
    db.query(VCSession).delete()
    db.query(Inspection).delete()
    db.query(AttendanceLog).delete()
    db.query(Project).delete()
    db.query(PMUTeam).delete()
    db.query(User).delete()
    db.commit()

    seed_database()

    return {
        "success": True,
        "message": "Demo database successfully reset to clean 75-project state."
    }
