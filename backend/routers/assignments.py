from typing import Optional
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
from models import Project, PMUTeam, Inspection, Anomaly
from schemas import AutoAssignRequest, AutoAssignResponse
from services.assignment_service import auto_assign_inspection, calculate_project_priority

router = APIRouter(prefix="/api/assignments", tags=["assignments"])

@router.post("/auto", response_model=AutoAssignResponse)
def trigger_auto_assignment(payload: Optional[AutoAssignRequest] = None, db: Session = Depends(get_db)):
    target_pid = payload.project_id if payload else None
    try:
        result = auto_assign_inspection(db, target_project_id=target_pid)
        return result
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.get("/due")
def get_due_inspections(limit: int = 15, db: Session = Depends(get_db)):
    projects = db.query(Project).all()
    due_list = []
    
    for p in projects:
        priority, breakdown = calculate_project_priority(db, p)
        last_insp = (
            db.query(Inspection)
            .filter(Inspection.project_id == p.id, Inspection.status == "Completed")
            .order_by(Inspection.inspection_date.desc())
            .first()
        )
        scheduled_insp = (
            db.query(Inspection)
            .filter(Inspection.project_id == p.id, Inspection.status.in_(["Scheduled", "In Progress"]))
            .first()
        )

        due_list.append({
            "project_id": p.id,
            "project_name": p.name,
            "scheme": p.scheme,
            "state": p.state,
            "district": p.district,
            "risk_category": p.risk_category,
            "compliance_score": p.compliance_score,
            "days_overdue": breakdown["days_overdue"],
            "anomaly_count": breakdown["anomaly_count"],
            "priority_score": round(priority, 1),
            "is_scheduled": scheduled_insp is not None,
            "scheduled_pmu_team": scheduled_insp.pmu_team.name if (scheduled_insp and scheduled_insp.pmu_team) else None,
            "scheduled_inspection_id": scheduled_insp.id if scheduled_insp else None
        })

    due_list.sort(key=lambda x: x["priority_score"], reverse=True)
    return due_list[:limit]


@router.get("/pmu-teams")
def list_pmu_teams(db: Session = Depends(get_db)):
    teams = db.query(PMUTeam).all()
    results = []
    for t in teams:
        active_count = (
            db.query(Inspection)
            .filter(Inspection.pmu_team_id == t.id, Inspection.status.in_(["Scheduled", "In Progress"]))
            .count()
        )
        completed_count = (
            db.query(Inspection)
            .filter(Inspection.pmu_team_id == t.id, Inspection.status == "Completed")
            .count()
        )
        results.append({
            "id": t.id,
            "name": t.name,
            "assigned_region": t.assigned_region,
            "availability": t.availability,
            "inspector_count": t.inspector_count,
            "lead_inspector": t.lead_inspector,
            "contact_email": t.contact_email,
            "phone": t.phone,
            "active_inspections_count": active_count,
            "completed_inspections_count": completed_count
        })
    return results
