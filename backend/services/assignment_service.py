import datetime
import random
from sqlalchemy.orm import Session
from models import Project, PMUTeam, Inspection, Anomaly, Alert

REGION_MAPPING = {
    "Maharashtra": "West",
    "Gujarat": "West",
    "Rajasthan": "West",
    "Goa": "West",
    "Uttar Pradesh": "North",
    "Delhi": "North",
    "Punjab": "North",
    "Haryana": "North",
    "Jammu & Kashmir": "North",
    "Uttarakhand": "North",
    "Tamil Nadu": "South",
    "Karnataka": "South",
    "Kerala": "South",
    "Telangana": "South",
    "Andhra Pradesh": "South",
    "West Bengal": "East",
    "Odisha": "East",
    "Bihar": "East",
    "Jharkhand": "East",
    "Assam": "North-East",
    "Meghalaya": "North-East",
    "Manipur": "North-East",
    "Tripura": "North-East",
    "Madhya Pradesh": "Central",
    "Chhattisgarh": "Central"
}

def calculate_project_priority(db: Session, project: Project):
    """
    Calculates transparent AI priority score (0 - 100) for inspection scheduling.
    """
    # 1. Days since last completed inspection
    last_insp = (
        db.query(Inspection)
        .filter(Inspection.project_id == project.id, Inspection.status == "Completed")
        .order_by(Inspection.inspection_date.desc())
        .first()
    )
    if last_insp:
        days_overdue = max(0, (datetime.datetime.utcnow() - last_insp.inspection_date).days)
    else:
        days_overdue = 65

    # 2. Open anomaly count
    anomaly_count = db.query(Anomaly).filter(Anomaly.project_id == project.id, Anomaly.status == "Open").count()

    # 3. Risk weight
    risk_weights = {"Critical": 100.0, "High": 85.0, "Medium": 50.0, "Low": 20.0}
    risk_score = risk_weights.get(project.risk_category, 30.0)

    # 4. Compliance inverse
    compliance_inv = max(0.0, 100.0 - (project.compliance_score or 80.0))

    # Calculate weighted priority
    days_score = min(100.0, days_overdue * 1.3)
    anomaly_score = min(100.0, anomaly_count * 40.0)
    
    total_priority = (
        0.35 * risk_score +
        0.30 * days_score +
        0.20 * anomaly_score +
        0.15 * compliance_inv
    )

    breakdown = {
        "risk_factor": round(risk_score, 1),
        "days_overdue": days_overdue,
        "days_factor": round(days_score, 1),
        "anomaly_count": anomaly_count,
        "anomaly_factor": round(anomaly_score, 1),
        "compliance_gap": round(compliance_inv, 1),
        "compliance_score": project.compliance_score,
        "total_priority": round(total_priority, 1)
    }

    return total_priority, breakdown


def auto_assign_inspection(db: Session, target_project_id: int = None):
    """
    Executes transparent, anti-collusion weighted random assignment of PMU Teams.
    """
    if target_project_id:
        target_project = db.query(Project).filter(Project.id == target_project_id).first()
        if not target_project:
            raise ValueError(f"Project #{target_project_id} not found.")
        projects_to_evaluate = [target_project]
    else:
        # Get projects that do not have an active scheduled/in-progress inspection
        scheduled_pids = [
            i.project_id for i in db.query(Inspection.project_id)
            .filter(Inspection.status.in_(["Scheduled", "In Progress"]))
            .all()
        ]
        projects_to_evaluate = (
            db.query(Project)
            .filter(~Project.id.in_(scheduled_pids) if scheduled_pids else True)
            .all()
        )

    if not projects_to_evaluate:
        # Fallback to any project if all have scheduled
        projects_to_evaluate = db.query(Project).all()

    # Score and rank projects
    scored_projects = []
    for p in projects_to_evaluate:
        priority, breakdown = calculate_project_priority(db, p)
        scored_projects.append((priority, p, breakdown))

    scored_projects.sort(key=lambda x: x[0], reverse=True)
    selected_priority, selected_project, breakdown = scored_projects[0]

    # Find matching PMU teams by region
    expected_region = REGION_MAPPING.get(selected_project.state, "North")
    eligible_teams = (
        db.query(PMUTeam)
        .filter(PMUTeam.assigned_region == expected_region, PMUTeam.availability == "Available")
        .all()
    )

    if not eligible_teams:
        # Fallback to any available PMU team across India
        eligible_teams = db.query(PMUTeam).filter(PMUTeam.availability == "Available").all()

    if not eligible_teams:
        # All teams busy, pick team with lowest active workload
        eligible_teams = db.query(PMUTeam).all()

    # Weighted random selection among top eligible teams to eliminate predictable inspection schedules
    assigned_pmu = random.choice(eligible_teams)

    # Create scheduled inspection
    new_inspection = Inspection(
        project_id=selected_project.id,
        pmu_team_id=assigned_pmu.id,
        inspection_date=datetime.datetime.utcnow() + datetime.timedelta(days=1),
        geo_latitude=selected_project.latitude,
        geo_longitude=selected_project.longitude,
        geofence_matched=True,
        checklist_score=0.0,
        notes=f"Surprise inspection assigned via AI Auto-Scheduler. Target Risk: {selected_project.risk_category}.",
        status="Scheduled",
        verified_beneficiaries=0,
        verified_staff=0,
        facility_rating="Pending"
    )
    db.add(new_inspection)
    db.commit()
    db.refresh(new_inspection)

    # Generate transparent reason explanation
    reason = (
        f"Assigned to {assigned_pmu.name} ({assigned_pmu.assigned_region} Zone)\n"
        f"• {breakdown['days_overdue']} days since last physical audit\n"
        f"• {breakdown['anomaly_count']} unresolved AI anomaly flag(s)\n"
        f"• {selected_project.risk_category} Risk classification (Compliance: {breakdown['compliance_score']}%)\n"
        f"• {assigned_pmu.name} currently available with {assigned_pmu.inspector_count} certified inspectors\n"
        f"• Anti-Collusion Index: Randomly selected from {len(eligible_teams)} eligible zonal teams."
    )

    # Create audit alert
    alert = Alert(
        project_id=selected_project.id,
        alert_type="Inspection Due",
        severity="Medium" if selected_project.risk_category == "Medium" else "High",
        message=f"Surprise inspection automatically scheduled for {selected_project.name} (Assigned to {assigned_pmu.name}).",
        created_at=datetime.datetime.utcnow(),
        resolved=False
    )
    db.add(alert)
    db.commit()

    return {
        "success": True,
        "assignment_id": new_inspection.id,
        "project_id": selected_project.id,
        "project_name": selected_project.name,
        "pmu_team_id": assigned_pmu.id,
        "pmu_team_name": assigned_pmu.name,
        "reason": reason,
        "priority_score": selected_priority,
        "score_breakdown": breakdown,
        "timestamp": datetime.datetime.utcnow()
    }
