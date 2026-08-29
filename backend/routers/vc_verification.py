import datetime
import random
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
from models import VCSession, Project, Alert
from schemas import VCSessionCreate

router = APIRouter(prefix="/api/vc", tags=["vc_verification"])

PARTICIPANTS_POOL = [
    {"name": "Dr. R. K. Saxena", "role": "Project Incharge"},
    {"name": "Smt. Sunita Devi", "role": "Staff Instructor"},
    {"name": "Master Rahul Kumar", "role": "Beneficiary Representative"},
    {"name": "Dr. A. P. Mishra", "role": "Resident Medical Officer"},
    {"name": "Shri Arvind Patel", "role": "Vocational Trainer"},
    {"name": "Ms. Pooja Sen", "role": "Social Worker / Counselor"}
]

@router.get("/queue")
def get_verification_queue(db: Session = Depends(get_db)):
    """
    Returns candidate projects prioritized for surprise video call checks.
    """
    flagged_projects = db.query(Project).filter(Project.risk_category.in_(["High", "Medium"])).limit(6).all()
    queue = []
    for p in flagged_projects:
        queue.append({
            "project_id": p.id,
            "project_name": p.name,
            "scheme": p.scheme,
            "state": p.state,
            "district": p.district,
            "risk_category": p.risk_category,
            "compliance_score": p.compliance_score,
            "recommended_participant": random.choice(PARTICIPANTS_POOL)["role"],
            "urgency": "Immediate" if p.risk_category == "High" else "Routine"
        })
    return queue


@router.post("/start-random")
def start_random_verification(db: Session = Depends(get_db)):
    """
    Randomly selects a project and participant to initiate a surprise video verification.
    """
    projects = db.query(Project).all()
    if not projects:
        raise HTTPException(status_code=404, detail="No projects found")
    
    # Weight towards High/Medium risk projects
    weights = [3 if p.risk_category == "High" else 2 if p.risk_category == "Medium" else 1 for p in projects]
    selected_project = random.choices(projects, weights=weights, k=1)[0]
    participant = random.choice(PARTICIPANTS_POOL)

    return {
        "success": True,
        "session_id": random.randint(1000, 9999),
        "project_id": selected_project.id,
        "project_name": selected_project.name,
        "scheme": selected_project.scheme,
        "state": selected_project.state,
        "district": selected_project.district,
        "risk_category": selected_project.risk_category,
        "compliance_score": selected_project.compliance_score,
        "participant_name": participant["name"],
        "participant_role": participant["role"],
        "phone": selected_project.contact_phone,
        "verification_prompts": [
            "Confirm live physical presence inside project premises.",
            "Verify current beneficiary headcount in the activity hall.",
            "Inspect lunch / nutrition supply register.",
            "Verify presence of certified medical/instructional staff."
        ],
        "timestamp": datetime.datetime.utcnow().isoformat()
    }


@router.post("/submit")
def submit_verification_session(payload: VCSessionCreate, db: Session = Depends(get_db)):
    project = db.query(Project).filter(Project.id == payload.project_id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    new_session = VCSession(
        project_id=payload.project_id,
        participant_role=payload.participant_role,
        participant_name=payload.participant_name,
        timestamp=datetime.datetime.utcnow(),
        status=payload.status,
        verification_notes=payload.verification_notes or "Surprise VC verification concluded by DoSJE Desk.",
        duration_seconds=payload.duration_seconds
    )
    db.add(new_session)

    # If escalated, raise an alert
    if payload.status == "Escalated":
        alert = Alert(
            project_id=project.id,
            alert_type="VC Verification Escalation",
            severity="Critical",
            message=f"Surprise VC verification failed/escalated for {project.name}. Participant: {payload.participant_name} ({payload.participant_role}). Notes: {payload.verification_notes}",
            created_at=datetime.datetime.utcnow(),
            resolved=False
        )
        db.add(alert)
        project.risk_category = "High"
        project.status = "Flagged"
    elif payload.status == "Verified":
        # Positive verification bump
        project.compliance_score = min(100.0, (project.compliance_score or 75.0) + 2.5)

    db.commit()
    db.refresh(new_session)

    return {
        "success": True,
        "session_id": new_session.id,
        "status": new_session.status,
        "message": f"VC Verification for {project.name} recorded with status '{payload.status}'."
    }


@router.get("/logs")
def get_vc_logs(limit: int = 25, db: Session = Depends(get_db)):
    sessions = (
        db.query(VCSession)
        .join(Project, VCSession.project_id == Project.id)
        .order_by(VCSession.timestamp.desc())
        .limit(limit)
        .all()
    )

    return [
        {
            "id": s.id,
            "project_id": s.project_id,
            "project_name": s.project.name,
            "scheme": s.project.scheme,
            "state": s.project.state,
            "district": s.project.district,
            "participant_name": s.participant_name,
            "participant_role": s.participant_role,
            "status": s.status,
            "verification_notes": s.verification_notes,
            "duration_seconds": s.duration_seconds,
            "time": s.timestamp.strftime("%d %b, %H:%M")
        } for s in sessions
    ]
