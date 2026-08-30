import datetime
import json
import random
from typing import Optional, List
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from database import get_db
from models import Project, Camera, MonitoringEvent, CCTVObservation, Evidence, Alert, Anomaly, Inspection
from schemas import AlertReviewRequest

router = APIRouter(prefix="/api/cctv", tags=["cctv"])
# Also export a secondary router for /cctv direct paths if needed
direct_router = APIRouter(prefix="/cctv", tags=["cctv-direct"])


def ensure_cameras_exist(project: Project, db: Session) -> List[Camera]:
    """
    Ensures the 4 standard camera feeds exist for a given project.
    """
    cameras = db.query(Camera).filter(Camera.project_id == project.id).all()
    if len(cameras) >= 4:
        return cameras

    camera_templates = [
        {"code": "CAM-01", "name": "Main Entrance", "location": "Main Entrance"},
        {"code": "CAM-02", "name": "Activity Hall", "location": "Activity Hall"},
        {"code": "CAM-03", "name": "Training Center", "location": "Training Center"},
        {"code": "CAM-04", "name": "Dining Area", "location": "Dining Area"},
    ]

    is_high_risk = project.risk_category == "High" or project.id in [1, 2, 3, 4]
    created = []
    now = datetime.datetime.utcnow()

    # Clear any incomplete set
    for c in cameras:
        db.delete(c)
    db.commit()

    for t in camera_templates:
        if is_high_risk:
            p_count = random.randint(1, 4)
            status = "WARNING" if t["code"] == "CAM-02" and project.id == 1 else "LIVE"
            if project.id == 3 and t["code"] == "CAM-04":
                status = "OFFLINE"
        else:
            p_count = random.randint(6, 18)
            status = "LIVE"

        cam = Camera(
            project_id=project.id,
            camera_code=t["code"],
            camera_name=t["name"],
            location=t["location"],
            status=status,
            detected_person_count=p_count,
            last_activity=now - datetime.timedelta(minutes=random.randint(1, 15)),
            resolution="1080p Full HD",
            created_at=now
        )
        db.add(cam)
        db.commit()
        db.refresh(cam)
        created.append(cam)

    return created


@router.get("/projects")
@direct_router.get("/projects")
def get_cctv_projects(db: Session = Depends(get_db)):
    """
    Returns list of all monitored institutes with their CCTV risk and active stream metrics.
    """
    projects = db.query(Project).all()
    results = []
    for p in projects:
        cams = db.query(Camera).filter(Camera.project_id == p.id).all()
        active_cams = sum(1 for c in cams if c.status == "LIVE")
        total_detected = sum(c.detected_person_count for c in cams) if cams else int(p.current_beneficiaries * 0.8)
        reported = p.current_beneficiaries or p.capacity
        discrepancy = round(max(0.0, ((reported - total_detected) / max(1, reported)) * 100.0), 1)

        latest_obs = db.query(CCTVObservation).filter(CCTVObservation.project_id == p.id).order_by(CCTVObservation.timestamp.desc()).first()
        risk_score = latest_obs.risk_score if latest_obs else (78.0 if p.risk_category == "High" else 22.0)

        open_cctv_alerts = db.query(Alert).filter(
            Alert.project_id == p.id,
            Alert.resolved == False,
            Alert.alert_type.in_(["Significant Attendance Discrepancy", "Unusual Low Activity", "No Activity During Operating Hours", "Camera Offline", "CCTV Inactivity"])
        ).count()

        results.append({
            "id": p.id,
            "name": p.name,
            "scheme": p.scheme,
            "state": p.state,
            "district": p.district,
            "risk_category": p.risk_category,
            "status": p.status,
            "reported_attendance": reported,
            "detected_presence": total_detected,
            "discrepancy_percentage": discrepancy,
            "cctv_risk_score": risk_score,
            "active_camera_count": active_cams if cams else 4,
            "total_cameras": 4,
            "open_alerts_count": open_cctv_alerts
        })

    return results


@router.get("/projects/{project_id}/cameras")
@direct_router.get("/projects/{project_id}/cameras")
def get_project_cameras(project_id: int, db: Session = Depends(get_db)):
    """
    Returns the 4 camera feeds for the specified institute.
    """
    project = db.query(Project).filter(Project.id == project_id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    cameras = ensure_cameras_exist(project, db)

    feeds = []
    for c in cameras:
        alert_msg = None
        if c.status == "WARNING":
            alert_msg = "Unusual Inactivity during scheduled operational hours"
        elif c.status == "OFFLINE":
            alert_msg = "Signal Loss / Power Outage Detected"

        diff_minutes = max(1, int((datetime.datetime.utcnow() - c.last_activity).total_seconds() / 60))
        last_motion_str = "Just now" if diff_minutes <= 2 else f"{diff_minutes} mins ago"

        feeds.append({
            "id": c.id,
            "camera_code": c.camera_code,
            "camera_name": c.camera_name,
            "location": c.location,
            "status": c.status,
            "detected_person_count": c.detected_person_count,
            "last_activity": c.last_activity.strftime("%H:%M:%S UTC"),
            "last_motion": last_motion_str,
            "resolution": c.resolution,
            "alert": alert_msg,
            "stream_bitrate": "4.2 Mbps",
            "fps": 30
        })

    return {
        "project": {
            "id": project.id,
            "name": project.name,
            "scheme": project.scheme,
            "state": project.state,
            "district": project.district,
            "risk_category": project.risk_category,
            "reported_attendance": project.current_beneficiaries or project.capacity
        },
        "system_status": "Operational (Simulation Mode Active)",
        "simulation_notice": "CCTV Integration Simulation — Production architecture supports future RTSP/WebRTC and Computer Vision integration.",
        "feeds": feeds
    }


@router.get("/cameras/{camera_id}")
@direct_router.get("/cameras/{camera_id}")
def get_camera_detail(camera_id: int, db: Session = Depends(get_db)):
    """
    Returns telemetry and streaming details for a single camera.
    """
    camera = db.query(Camera).filter(Camera.id == camera_id).first()
    if not camera:
        raise HTTPException(status_code=404, detail="Camera not found")

    project = camera.project
    diff_minutes = max(1, int((datetime.datetime.utcnow() - camera.last_activity).total_seconds() / 60))

    return {
        "id": camera.id,
        "camera_code": camera.camera_code,
        "camera_name": camera.camera_name,
        "location": camera.location,
        "status": camera.status,
        "detected_person_count": camera.detected_person_count,
        "last_activity": camera.last_activity.strftime("%d %b %Y, %H:%M:%S UTC"),
        "last_motion": f"{diff_minutes} mins ago",
        "resolution": camera.resolution,
        "project_id": project.id,
        "project_name": project.name,
        "fps": 30,
        "bitrate": "4.2 Mbps",
        "codec": "H.265 / HEVC (Encrypted)",
        "edge_model": "YOLOv8-DoSJE-Headcount-v1.4 (Simulated)"
    }


@router.get("/cameras/{camera_id}/events")
@direct_router.get("/cameras/{camera_id}/events")
def get_camera_events(camera_id: int, db: Session = Depends(get_db)):
    """
    Returns recent events detected on this specific camera.
    """
    events = (
        db.query(MonitoringEvent)
        .filter(MonitoringEvent.camera_id == camera_id)
        .order_by(MonitoringEvent.timestamp.desc())
        .limit(20)
        .all()
    )

    return [
        {
            "id": e.id,
            "camera_id": e.camera_id,
            "project_id": e.project_id,
            "event_type": e.event_type,
            "detected_person_count": e.detected_person_count,
            "timestamp": e.timestamp.strftime("%d %b, %H:%M"),
            "severity": e.severity,
            "description": e.description
        } for e in events
    ]


@router.get("/projects/{project_id}/analytics")
@direct_router.get("/projects/{project_id}/analytics")
def get_project_cctv_analytics(project_id: int, db: Session = Depends(get_db)):
    """
    Core CCTV intelligence endpoint computing:
    1. AI Presence Analysis
    2. Attendance Cross-Verification
    3. CCTV Monitoring Risk Score Breakdown
    4. Today's Monitoring Timeline
    5. Evidence Snapshots
    """
    project = db.query(Project).filter(Project.id == project_id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    cameras = ensure_cameras_exist(project, db)

    # 1. Presence Analysis
    current_detected = sum(c.detected_person_count for c in cameras)
    reported = project.current_beneficiaries or project.capacity
    expected = project.capacity

    # Historical average / peak from events
    events = (
        db.query(MonitoringEvent)
        .filter(MonitoringEvent.project_id == project.id)
        .order_by(MonitoringEvent.timestamp.asc())
        .all()
    )

    if events:
        counts = [e.detected_person_count for e in events if e.detected_person_count > 0]
        avg_presence = int(sum(counts) / max(1, len(counts))) if counts else current_detected
        peak_presence = max(counts) if counts else max(current_detected, 20)
    else:
        avg_presence = int(current_detected * 0.9)
        peak_presence = int(current_detected * 1.3)

    # Activity level
    ratio = current_detected / max(1, reported)
    if ratio >= 0.70:
        activity_level = "Normal"
        activity_color = "emerald"
        status_label = "🟢 Normal Physical Activity"
    elif ratio >= 0.35:
        activity_level = "Low Activity"
        activity_color = "amber"
        status_label = "🟡 Below Expected Presence"
    else:
        activity_level = "No Activity"
        activity_color = "rose"
        status_label = "🔴 Severe Inactivity / Discrepancy"

    # 2. Attendance Cross-Verification
    discrepancy_pct = round(max(0.0, ((reported - current_detected) / max(1, reported)) * 100.0), 1)

    if discrepancy_pct >= 50.0:
        risk_status = "HIGH RISK"
        risk_color = "rose"
        risk_badge = "🔴 HIGH RISK"
        explanation = "Significant difference between reported attendance and observed physical presence. Human verification recommended."
    elif discrepancy_pct >= 25.0:
        risk_status = "MODERATE RISK"
        risk_color = "amber"
        risk_badge = "🟡 MODERATE RISK"
        explanation = "Moderate variance observed between biometric roster and physical area headcount. Review advised."
    else:
        risk_status = "LOW RISK"
        risk_color = "emerald"
        risk_badge = "🟢 COMPLIANT"
        explanation = "Observed CCTV headcount aligns with reported attendance within acceptable variance (+/- 15%)."

    # 3. CCTV Monitoring Risk Score Calculation
    has_offline = any(c.status == "OFFLINE" for c in cameras)
    has_inactivity = any(c.detected_person_count == 0 for c in cameras)
    has_anomalies = db.query(Anomaly).filter(Anomaly.project_id == project.id, Anomaly.status == "Open").count() > 0

    mismatch_points = round(min(35.0, (discrepancy_pct / 100.0) * 35.0), 1)
    offline_points = 20.0 if has_offline else 0.0
    inactivity_points = 15.0 if has_inactivity else (5.0 if activity_level == "Low Activity" else 0.0)
    anomaly_points = 12.0 if has_anomalies else 0.0
    baseline_points = 10.0 if project.risk_category == "High" else 5.0

    calculated_score = round(min(100.0, mismatch_points + offline_points + inactivity_points + anomaly_points + baseline_points), 1)

    # 4. Timeline Events
    timeline_records = []
    for ev in events[-10:]:
        cam_code = ev.camera.camera_code if ev.camera else "CAM-01"
        cam_name = ev.camera.camera_name if ev.camera else "Zone"
        
        # Color & icon
        if "Started" in ev.event_type or "Restored" in ev.event_type:
            icon = "🟢"
            badge_color = "bg-emerald-50 text-emerald-700 border-emerald-200"
        elif "Dropped" in ev.event_type or "Low" in ev.event_type:
            icon = "🟡"
            badge_color = "bg-amber-50 text-amber-700 border-amber-200"
        elif "No Activity" in ev.event_type or "Offline" in ev.event_type:
            icon = "🔴"
            badge_color = "bg-rose-50 text-rose-700 border-rose-200"
        else:
            icon = "👥"
            badge_color = "bg-blue-50 text-blue-700 border-blue-200"

        timeline_records.append({
            "id": ev.id,
            "time": ev.timestamp.strftime("%I:%M %p"),
            "date": ev.timestamp.strftime("%d %b"),
            "event_type": ev.event_type,
            "detected_person_count": ev.detected_person_count,
            "camera_code": cam_code,
            "camera_name": cam_name,
            "severity": ev.severity,
            "description": ev.description,
            "icon": icon,
            "badge_color": badge_color
        })

    # 5. Evidence Snapshots
    evidence_items = (
        db.query(Evidence)
        .filter(Evidence.project_id == project.id)
        .order_by(Evidence.timestamp.desc())
        .limit(6)
        .all()
    )

    evidence_records = []
    for ev in evidence_items:
        cam_name = ev.camera.camera_name if ev.camera else "Facility Camera"
        evidence_records.append({
            "id": ev.id,
            "camera_name": cam_name,
            "camera_code": ev.camera.camera_code if ev.camera else "CAM-02",
            "timestamp": ev.timestamp.strftime("%I:%M %p, %d %b"),
            "reason": ev.reason,
            "evidence_path": ev.evidence_path,
            "thumbnail_data": ev.thumbnail_data or f"{cam_name} Frame Snapshot"
        })

    # If no evidence exists yet for high risk, provide baseline generated record
    if not evidence_records and (project.risk_category == "High" or discrepancy_pct > 40.0):
        evidence_records.append({
            "id": 999,
            "camera_name": "Activity Hall",
            "camera_code": "CAM-02",
            "timestamp": datetime.datetime.utcnow().strftime("%I:%M %p, %d %b"),
            "reason": f"Attendance discrepancy detected: {discrepancy_pct}% deviation between reported and physical presence.",
            "evidence_path": f"cctv_snapshot_{project.id}_CAM-02.jpg",
            "thumbnail_data": "Activity Hall - Peak slot vacant"
        })

    return {
        "project": {
            "id": project.id,
            "name": project.name,
            "scheme": project.scheme,
            "state": project.state,
            "district": project.district,
            "capacity": project.capacity,
            "current_beneficiaries": reported,
            "risk_category": project.risk_category,
            "status": project.status
        },
        "presence_analysis": {
            "current_detected": current_detected,
            "expected_presence": reported,
            "capacity": expected,
            "average_presence_today": avg_presence,
            "peak_presence_today": peak_presence,
            "activity_level": activity_level,
            "activity_color": activity_color,
            "status_label": status_label
        },
        "cross_verification": {
            "reported_attendance": reported,
            "cctv_presence_estimate": current_detected,
            "difference_percentage": discrepancy_pct,
            "risk_status": risk_status,
            "risk_badge": risk_badge,
            "risk_color": risk_color,
            "explanation": explanation,
            "cautious_disclaimer": "AI-assisted presence estimation serves as an evidentiary risk signal. Final audit requires on-site human verification."
        },
        "cctv_risk_score": {
            "score": calculated_score,
            "category": "High" if calculated_score >= 65 else ("Medium" if calculated_score >= 40 else "Low"),
            "risk_color": "rose" if calculated_score >= 65 else ("amber" if calculated_score >= 40 else "emerald"),
            "breakdown": {
                "attendance_discrepancy": mismatch_points,
                "camera_offline": offline_points,
                "unusual_inactivity": inactivity_points,
                "previous_anomalies": anomaly_points,
                "baseline_weight": baseline_points
            }
        },
        "timeline": timeline_records,
        "evidence_snapshots": evidence_records,
        "system_status": "Operational (Simulation Mode Active)",
        "simulation_notice": "CCTV Integration Simulation — Production architecture supports future RTSP/WebRTC and Computer Vision integration."
    }


@router.get("/alerts")
@direct_router.get("/alerts")
def get_cctv_alerts(limit: int = 20, resolved: bool = False, db: Session = Depends(get_db)):
    """
    Returns CCTV-specific automated monitoring alerts.
    """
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


@router.post("/alerts/{alert_id}/review")
@direct_router.post("/alerts/{alert_id}/review")
def mark_alert_reviewed(alert_id: int, payload: Optional[AlertReviewRequest] = None, db: Session = Depends(get_db)):
    """
    Marks an automated CCTV alert as reviewed in the SQLite database.
    """
    alert = db.query(Alert).filter(Alert.id == alert_id).first()
    if not alert:
        raise HTTPException(status_code=404, detail="Alert not found")

    alert.resolved = True
    db.commit()

    return {
        "success": True,
        "alert_id": alert.id,
        "project_id": alert.project_id,
        "status": "Reviewed",
        "message": f"Alert #{alert.id} ({alert.alert_type}) has been successfully marked as reviewed and archived.",
        "resolved_at": datetime.datetime.utcnow().strftime("%d %b %Y, %H:%M:%S UTC")
    }


@router.post("/run-analysis/{project_id}")
@direct_router.post("/run-analysis/{project_id}")
def run_cctv_analysis(project_id: int, db: Session = Depends(get_db)):
    """
    Recalculates CCTV presence and cross-verification based on latest telemetry.
    """
    project = db.query(Project).filter(Project.id == project_id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    cameras = ensure_cameras_exist(project, db)
    current_detected = sum(c.detected_person_count for c in cameras)
    reported = project.current_beneficiaries or project.capacity
    discrepancy = round(max(0.0, ((reported - current_detected) / max(1, reported)) * 100.0), 1)

    # Save new observation
    obs = CCTVObservation(
        camera_id=cameras[1].id,
        project_id=project.id,
        reported_attendance=reported,
        detected_presence=current_detected,
        discrepancy_percentage=discrepancy,
        risk_score=82.0 if discrepancy > 40 else 20.0,
        risk_factors=str({"discrepancy": discrepancy, "timestamp": datetime.datetime.utcnow().isoformat()}),
        timestamp=datetime.datetime.utcnow()
    )
    db.add(obs)
    db.commit()

    return {
        "success": True,
        "project_id": project.id,
        "detected_presence": current_detected,
        "reported_attendance": reported,
        "discrepancy_percentage": discrepancy,
        "status": "Analysis Complete"
    }


@router.post("/run-demo-scenario/{project_id}")
@direct_router.post("/run-demo-scenario/{project_id}")
def run_cctv_demo_scenario(project_id: int, db: Session = Depends(get_db)):
    """
    Executes the REAL multi-step CCTV Anomaly Scenario:
    Step 1: Normal monitoring baseline
    Step 2: Sudden drop in detected presence
    Step 3: Cross-verifies attendance vs presence
    Step 4: Generates discrepancy alert in SQLite
    Step 5: Calculates elevated CCTV risk score
    Step 6: Saves event & evidence snapshot in SQLite
    Step 7: Creates/updates anomaly in SQLite Anomaly table
    Step 8: Updates project status to 'Flagged' and risk to 'High'
    """
    project = db.query(Project).filter(Project.id == project_id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    cameras = ensure_cameras_exist(project, db)
    now = datetime.datetime.utcnow()
    reported = project.current_beneficiaries or project.capacity or 60

    # Initial baseline
    initial_presence = int(reported * 0.85)

    # Step 2: Drop presence drastically
    dropped_presence = random.randint(8, 15)
    
    # Update individual cameras
    cameras[0].detected_person_count = 3   # Main Entrance
    cameras[0].status = "LIVE"
    cameras[1].detected_person_count = 4   # Activity Hall
    cameras[1].status = "WARNING"
    cameras[2].detected_person_count = 2   # Training Center
    cameras[2].status = "LIVE"
    cameras[3].detected_person_count = max(0, dropped_presence - 9) # Dining Area
    cameras[3].status = "LIVE"

    # Step 3: Compute discrepancy
    discrepancy_pct = round(((reported - dropped_presence) / reported) * 100.0, 1)

    # Step 4: Create Discrepancy Alert in SQLite
    alert = Alert(
        project_id=project.id,
        alert_type="Significant Attendance Discrepancy",
        severity="Critical",
        message=f"CCTV AI detected acute attendance discrepancy at {project.name}: Only {dropped_presence} persons observed across 4 cameras against {reported} reported beneficiaries ({discrepancy_pct}% mismatch).",
        created_at=now,
        resolved=False
    )
    db.add(alert)
    db.commit()
    db.refresh(alert)

    # Step 5: Save CCTVObservation & High Risk Score
    new_risk_score = round(min(98.0, 35.0 + 15.0 + 12.0 + (discrepancy_pct * 0.3)), 1)
    obs = CCTVObservation(
        camera_id=cameras[1].id,
        project_id=project.id,
        reported_attendance=reported,
        detected_presence=dropped_presence,
        discrepancy_percentage=discrepancy_pct,
        risk_score=new_risk_score,
        risk_factors=json.dumps({
            "attendance_discrepancy": 35.0,
            "unusual_inactivity": 15.0,
            "previous_anomalies": 12.0,
            "discrepancy_pct": discrepancy_pct
        }),
        timestamp=now
    )
    db.add(obs)

    # Step 6: Save MonitoringEvent & Evidence Record
    ev = MonitoringEvent(
        camera_id=cameras[1].id,
        project_id=project.id,
        event_type="No Activity Detected",
        detected_person_count=4,
        timestamp=now,
        severity="Critical",
        description=f"🔴 Sudden collapse in physical presence: Only {dropped_presence} persons detected during scheduled peak hours ({reported} reported). Potential proxy operation."
    )
    db.add(ev)
    db.commit()
    db.refresh(ev)

    evidence_rec = Evidence(
        project_id=project.id,
        camera_id=cameras[1].id,
        event_id=ev.id,
        evidence_path=f"cctv_evidence_anomaly_{project.id}_{now.strftime('%H%M%S')}.jpg",
        thumbnail_data=f"Activity Hall - Severe Vacancy Detected ({dropped_presence}/{reported} Present)",
        reason=f"Significant attendance discrepancy: {discrepancy_pct}% difference between reported attendance ({reported}) and observed CCTV headcount ({dropped_presence}).",
        timestamp=now
    )
    db.add(evidence_rec)

    # Step 7: Create/Update Anomaly in Anomaly Table
    explanation_text = (
        f"Risk elevated due to acute attendance discrepancy ({discrepancy_pct}%) detected via automated CCTV presence analysis "
        f"(Observed physical headcount: {dropped_presence} vs Reported daily roster: {reported} beneficiaries). "
        f"Repeated low activity and high mismatch signal potential ghost attendance or proxy functioning. Immediate surprise on-site inspection recommended."
    )

    existing_anomaly = db.query(Anomaly).filter(Anomaly.project_id == project.id, Anomaly.status == "Open").first()
    if existing_anomaly:
        existing_anomaly.anomaly_type = "Potential Proxy Functioning / CCTV Discrepancy"
        existing_anomaly.explanation = explanation_text
        existing_anomaly.anomaly_score = -0.78
        existing_anomaly.detected_at = now
        anomaly_id = existing_anomaly.id
    else:
        new_anomaly = Anomaly(
            project_id=project.id,
            anomaly_score=-0.78,
            anomaly_type="Potential Proxy Functioning / CCTV Discrepancy",
            explanation=explanation_text,
            detected_at=now,
            status="Open"
        )
        db.add(new_anomaly)
        db.commit()
        db.refresh(new_anomaly)
        anomaly_id = new_anomaly.id

    # Step 8: Update Project Status to Flagged and Risk to High
    project.risk_category = "High"
    project.status = "Flagged"
    db.commit()

    return {
        "success": True,
        "step_executed": "CCTV_ANOMALY_SCENARIO_COMPLETED",
        "project_id": project.id,
        "project_name": project.name,
        "initial_presence": initial_presence,
        "dropped_presence": dropped_presence,
        "reported_attendance": reported,
        "discrepancy_pct": discrepancy_pct,
        "new_risk_score": new_risk_score,
        "alert_created": {
            "id": alert.id,
            "type": alert.alert_type,
            "severity": alert.severity,
            "message": alert.message
        },
        "anomaly_created": {
            "id": anomaly_id,
            "type": "Potential Proxy Functioning / CCTV Discrepancy",
            "score": -0.78,
            "explanation": explanation_text
        },
        "evidence_created": {
            "id": evidence_rec.id,
            "path": evidence_rec.evidence_path,
            "reason": evidence_rec.reason
        },
        "message": f"CCTV Anomaly Scenario successfully executed for {project.name}. Discrepancy alert logged, anomaly record updated in SQLite, and facility flagged for surprise audit."
    }


@router.post("/recommend-inspection/{project_id}")
@direct_router.post("/recommend-inspection/{project_id}")
def recommend_surprise_inspection(project_id: int, db: Session = Depends(get_db)):
    """
    Generates a priority surprise audit dispatch recommendation linked with CCTV evidence.
    """
    project = db.query(Project).filter(Project.id == project_id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    # Ensure project is flagged
    project.risk_category = "High"
    project.status = "Flagged"

    # Create recommendation alert
    rec_alert = Alert(
        project_id=project.id,
        alert_type="Surprise Inspection Recommended",
        severity="Critical",
        message=f"Surprise physical audit recommended for {project.name} due to high-risk CCTV presence discrepancy. Direct PMU team dispatch required.",
        created_at=datetime.datetime.utcnow(),
        resolved=False
    )
    db.add(rec_alert)
    db.commit()

    return {
        "success": True,
        "project_id": project.id,
        "project_name": project.name,
        "recommended_action": "DISPATCH_PMU_TEAM",
        "redirect_tab": "assignments",
        "message": f"Surprise inspection successfully prioritized for {project.name}. Redirecting to Smart Inspection Assignment..."
    }
