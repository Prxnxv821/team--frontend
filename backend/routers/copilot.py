import datetime
from typing import Optional, List, Dict, Any
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session
from database import get_db
from models import Project, Anomaly, Alert, Inspection, PMUTeam, Beneficiary, BiometricMatch, Camera, MonitoringEvent
from routers.blockchain import add_blockchain_event

router = APIRouter(prefix="/api/copilot", tags=["copilot"])
direct_router = APIRouter(prefix="/copilot", tags=["copilot"])


class CopilotChatRequest(BaseModel):
    message: str
    role: Optional[str] = "DoSJE Official"
    context_tab: Optional[str] = "overview"
    project_id: Optional[int] = None


class CopilotActionRecommendation(BaseModel):
    label: str
    action_type: str  # NAVIGATE, GENERATE_NOTICE, RUN_SCAN, DISPATCH_AUDIT
    target_tab: Optional[str] = None
    target_id: Optional[int] = None


class CopilotChatResponse(BaseModel):
    reply: str
    actions: List[CopilotActionRecommendation] = []
    referenced_projects: List[Dict[str, Any]] = []
    timestamp: str


@router.get("/suggested-prompts")
@direct_router.get("/suggested-prompts")
def get_suggested_prompts(role: Optional[str] = "DoSJE Official"):
    if role == "PMU Team":
        return {
            "prompts": [
                "What are my assigned high-priority surprise audits this week?",
                "Which center in my zone has the highest CCTV attendance discrepancy?",
                "Show checklist requirements for NAPDDR IRCA de-addiction centers",
                "Explain the geofence GPS lock protocol for on-site audits"
            ]
        }
    elif role == "State Authority":
        return {
            "prompts": [
                "Give me the state-wide compliance summary and high-risk centers",
                "Which centers in my state have biometric duplicate fraud collisions?",
                "How many surprise inspections were completed in our state this month?",
                "Draft a state vigilance advisory for non-compliant centers"
            ]
        }
    else: # DoSJE Official (Default)
        return {
            "prompts": [
                "Which centers currently have the highest risk and attendance collapse?",
                "Why is Aastha Drug De-Addiction Centre (Facility #1) flagged as High Risk?",
                "Explain how the 512-d ArcFace Biometric Ghost Hunter caught duplicate beneficiaries",
                "Draft a formal Show-Cause Notice for Aastha Drug De-Addiction Centre",
                "How does the Anti-Collusion Smart PMU Assignment prevent inspector bias?"
            ]
        }


@router.post("/chat", response_model=CopilotChatResponse)
@direct_router.post("/chat", response_model=CopilotChatResponse)
def copilot_chat(payload: CopilotChatRequest, db: Session = Depends(get_db)):
    msg = payload.message.lower().strip()
    now_str = datetime.datetime.utcnow().strftime("%I:%M %p")

    actions: List[CopilotActionRecommendation] = []
    referenced_projects: List[Dict[str, Any]] = []

    # 1. Intent: High Risk / Top Flagged Facilities
    if any(k in msg for k in ["high risk", "flagged", "top risk", "critical", "worst", "lowest compliance", "attendance drop", "proxy functioning"]):
        high_risk = db.query(Project).filter(Project.risk_category == "High").all()
        if not high_risk:
            high_risk = db.query(Project).order_by(Project.compliance_score.asc()).limit(4).all()

        p_list_md = "\n".join([
            f"- **{p.name}** ({p.district}, {p.state} • *{p.scheme}*): Compliance **{p.compliance_score}%**, Capacity {p.capacity}, Status: `{p.status}`"
            for p in high_risk[:4]
        ])

        reply = (
            f"### 🚨 High-Risk Institutions Requiring Immediate Governance Action\n\n"
            f"The AI Isolation Forest and CCTV telemetry currently identify **{len(high_risk)} critical facilities** flagged as High Risk:\n\n"
            f"{p_list_md}\n\n"
            f"> **Primary Risk Factors**: Multi-week beneficiary collapse, prolonged inspection gaps (>60 days), and unresolved CCTV headcount discrepancies.\n\n"
            f"Would you like me to **dispatch surprise PMU inspections** or **draft a formal Show-Cause Notice** for these facilities?"
        )

        actions.append(CopilotActionRecommendation(
            label="🔍 View High-Risk Projects",
            action_type="NAVIGATE",
            target_tab="projects"
        ))
        actions.append(CopilotActionRecommendation(
            label="📹 Inspect CCTV Discrepancies",
            action_type="NAVIGATE",
            target_tab="monitoring"
        ))
        actions.append(CopilotActionRecommendation(
            label="⚖️ Draft Show-Cause Notice (Facility #1)",
            action_type="GENERATE_NOTICE",
            target_id=1
        ))

        referenced_projects = [{"id": p.id, "name": p.name, "state": p.state} for p in high_risk[:3]]

    # 2. Intent: Specific Facility #1 (Aastha Rehab / Target Anomaly)
    elif any(k in msg for k in ["aastha", "facility #1", "project 1", "facility 1", "irca"]):
        p1 = db.query(Project).filter(Project.id == 1).first()
        anom = db.query(Anomaly).filter(Anomaly.project_id == 1).first()
        cams = db.query(Camera).filter(Camera.project_id == 1).all()

        reply = (
            f"### 📋 Deep-Dive Audit Dossier: {p1.name if p1 else 'Aastha Drug De-Addiction Centre'}\n\n"
            f"- **Scheme**: NAPDDR (Integrated Rehabilitation Centre for Addicts)\n"
            f"- **Location**: {p1.district if p1 else 'Pune'}, {p1.state if p1 else 'Maharashtra'}\n"
            f"- **Compliance Score**: **{p1.compliance_score if p1 else 45.0}%** (Classified: `{p1.risk_category if p1 else 'High'}`)\n"
            f"- **Beneficiary Capacity**: {p1.capacity if p1 else 45} (Reported: {p1.current_beneficiaries if p1 else 14})\n\n"
            f"#### 🧠 AI Anomaly Diagnostic (Isolation Forest + CCTV):\n"
            f"1. **Severe Attendance Collapse**: Reported physical presence collapsed by **70.8%** while quarterly grant claims remained at 100% capacity.\n"
            f"2. **CCTV Zone Inactivity**: Training Center & Dining cameras detected only 12-14 distinct individuals during peak afternoon hours.\n"
            f"3. **Audit Overdue**: 68 days elapsed since the last verified on-site biometric audit.\n\n"
            f"**Recommended Action**: Issue statutory Show-Cause Notice and dispatch priority unannounced PMU Zonal Team."
        )

        actions.append(CopilotActionRecommendation(
            label="⚖️ Generate Show-Cause Notice",
            action_type="GENERATE_NOTICE",
            target_id=1
        ))
        actions.append(CopilotActionRecommendation(
            label="🎲 Auto-Assign Surprise Audit",
            action_type="NAVIGATE",
            target_tab="assignments"
        ))
        actions.append(CopilotActionRecommendation(
            label="📹 Open Live CCTV Feeds",
            action_type="NAVIGATE",
            target_tab="monitoring"
        ))

    # 3. Intent: Draft Show-Cause Notice
    elif any(k in msg for k in ["show-cause", "show cause", "notice", "draft notice", "legal notice", "penalty", "suspend grant"]):
        p1 = db.query(Project).filter(Project.id == 1).first()
        
        reply = (
            f"### ⚖️ Statutory Show-Cause Notice Generated\n\n"
            f"I have prepared a formal **Ministry of Social Justice & Empowerment Show-Cause & Grant Suspension Notice** for **{p1.name if p1 else 'Aastha Drug De-Addiction & IRCA Centre'}** under Section 14 of the Central Scheme Guidelines.\n\n"
            f"- **Reference #**: `DoSJE/VIG/2026/SEC-14/0089`\n"
            f"- **Grounds**: 70.8% unverified attendance drop, persistent CCTV discrepancy (>45%), and unauthorized duplicate biometric registrations.\n"
            f"- **Statutory Window**: 7 calendar days to submit formal explanation to the National Vigilance Desk.\n"
            f"- **Interim Measure**: Monthly grant subsidy disbursal placed in provisional suspension.\n\n"
            f"Click the button below to inspect, print, or download the formal signed Government legal notice."
        )

        actions.append(CopilotActionRecommendation(
            label="📄 Open & Print Official Legal Notice",
            action_type="GENERATE_NOTICE",
            target_id=1
        ))

    # 4. Intent: Biometrics / Ghost Beneficiaries / ArcFace / Duplication
    elif any(k in msg for k in ["biometric", "ghost", "arcface", "duplicate", "face", "deduplication", "siphoned", "aadhaar"]):
        matches = db.query(BiometricMatch).filter(BiometricMatch.status != "Exonerated").all()
        leakage = sum(m.siphoned_grant_estimate for m in matches)

        reply = (
            f"### 👤 AI Biometric De-Duplication Engine ('Ghost Hunter')\n\n"
            f"The biometric engine uses **DeepFace ArcFace 512-dimensional facial embeddings** combined with **MinHash Locality Sensitive Hashing (LSH)** to identify cross-center double enrollments across all 75 DoSJE facilities.\n\n"
            f"- **Active Collisions Flagged**: **{len(matches)} duplicate pairs**\n"
            f"- **Total Grant Leakage Prevented**: **₹{leakage/100000:.2f} Lakhs**\n"
            f"- **Top Detected Case**: **Rahul Kumar Verma** cross-enrolled at *Aastha Rehab (Pune, NAPDDR)* and *Jagriti Center (Mumbai, PM-AJAY)* (Distance: 148 km) with conflicting morning punch timestamps (09:15 AM vs 10:30 AM).\n\n"
            f"All confirmed collisions automatically freeze grant disbursals and commit immutable fraud hashes to the **SHA-256 Blockchain Ledger**."
        )

        actions.append(CopilotActionRecommendation(
            label="👤 Open Biometric De-Duplication Matrix",
            action_type="NAVIGATE",
            target_tab="biometrics"
        ))
        actions.append(CopilotActionRecommendation(
            label="🎬 Run Ghost Hunter Demo",
            action_type="NAVIGATE",
            target_tab="biometrics"
        ))

    # 5. Intent: CCTV Monitoring / Presence / Cameras
    elif any(k in msg for k in ["cctv", "camera", "presence", "stream", "video", "headcount"]):
        reply = (
            f"### 📹 Smart CCTV Monitoring & AI Presence Analytics\n\n"
            f"The CCTV surveillance suite performs continuous zone-wise person detection across **4 high-resolution cameras per facility** (Main Entrance, Activity Hall, Training Center, Dining Area).\n\n"
            f"- **Automated Cross-Verification**: Compares computer-vision headcount against portal-reported attendance rosters in real time.\n"
            f"- **Automated Alert Thresholds**: Triggers Critical Alerts when physical occupancy discrepancy exceeds **35%**.\n"
            f"- **Cryptographic Evidence Snapping**: Automatically captures timestamped visual snapshots during anomaly intervals for parliamentary audit review."
        )

        actions.append(CopilotActionRecommendation(
            label="📹 Open Smart CCTV Monitoring Hub",
            action_type="NAVIGATE",
            target_tab="monitoring"
        ))

    # 6. Intent: Smart Assignment / Anti-Collusion / PMU
    elif any(k in msg for k in ["assignment", "pmu", "anti-collusion", "random", "bias", "inspector", "dispatch"]):
        reply = (
            f"### 🎲 Anti-Collusion Smart Inspection Assignment Engine\n\n"
            f"To eliminate inspector bribery and regional familiarity bias, the platform employs a **Multi-Factor Weighted Priority Algorithm**:\n\n"
            f"$$\\text{{Score}} = 0.40 \\cdot \\text{{Anomaly Score}} + 0.30 \\cdot \\text{{Days Overdue}} + 0.20 \\cdot \\text{{CCTV Discrepancy}} + 0.10 \\cdot \\text{{Risk Rank}}$$\n\n"
            f"- **Zonal Dynamic Rotation**: PMU teams cannot inspect the same facility consecutively.\n"
            f"- **Just-In-Time Geofence Dispatch**: Inspection assignments are sealed until 2 hours prior to the unannounced visit."
        )

        actions.append(CopilotActionRecommendation(
            label="🎲 Open Smart Inspection Assignment",
            action_type="NAVIGATE",
            target_tab="assignments"
        ))

    # 7. Intent: Blockchain / Integrity / Ledger
    elif any(k in msg for k in ["blockchain", "ledger", "sha-256", "tamper", "immutable", "hash"]):
        reply = (
            f"### 🔗 Immutable Cryptographic Blockchain Ledger\n\n"
            f"Every high-stakes governance action—including mobile inspection submissions, biometric fraud confirmations, and grant suspension orders—is permanently hashed using **SHA-256 Merkle blocks**.\n\n"
            f"- **Zero Tampering Guarantee**: Modifying any past inspection or attendance record immediately breaks the mathematical Merkle root, alerting the National Vigilance Desk.\n"
            f"- **Transparent Audit Trail**: Verifiable by parliamentary audit committees and state vigilance directors."
        )

        actions.append(CopilotActionRecommendation(
            label="🔗 Explore Blockchain Ledger",
            action_type="NAVIGATE",
            target_tab="blockchain"
        ))

    # 8. General / Fallback Response
    else:
        total_projects = db.query(Project).count()
        flagged = db.query(Project).filter(Project.risk_category == "High").count()
        reply = (
            f"### 🤖 DoSJE AI Governance Copilot Online\n\n"
            f"I am monitoring **{total_projects} welfare institutions** nationwide with **{flagged} currently flagged as High Risk**.\n\n"
            f"You can ask me to:\n"
            f"- 🚨 *'Show all high-risk centers in Maharashtra or UP'*\n"
            f"- 👤 *'Explain the biometric duplicate fraud detection results'*\n"
            f"- 📹 *'Summarize CCTV attendance discrepancies across rehabilitation centers'*\n"
            f"- ⚖️ *'Draft a formal statutory Show-Cause Notice for Facility #1'*\n"
            f"- 🎲 *'Explain how the anti-collusion PMU assignment algorithm operates'*"
        )

        actions.append(CopilotActionRecommendation(
            label="🚨 View High-Risk Facilities",
            action_type="NAVIGATE",
            target_tab="projects"
        ))
        actions.append(CopilotActionRecommendation(
            label="👤 Inspect Biometric De-Duplication",
            action_type="NAVIGATE",
            target_tab="biometrics"
        ))

    return {
        "reply": reply,
        "actions": actions,
        "referenced_projects": referenced_projects,
        "timestamp": now_str
    }


@router.post("/generate-notice/{project_id}")
@direct_router.post("/generate-notice/{project_id}")
def generate_show_cause_notice(project_id: int, db: Session = Depends(get_db)):
    """
    Generates a formal, official Ministry of Social Justice & Empowerment Show-Cause Notice.
    """
    project = db.query(Project).filter(Project.id == project_id).first()
    if not project:
        project = db.query(Project).first()

    now = datetime.datetime.utcnow()
    deadline = now + datetime.timedelta(days=7)
    ref_no = f"DoSJE/VIG/2026/SEC-14/{project.id:04d}-{now.strftime('%m%d')}"

    # Log to Blockchain
    add_blockchain_event(
        event_type="SHOW_CAUSE_NOTICE_ISSUED",
        facility_name=project.name,
        inspector="National Vigilance Authority",
        details={
            "reference_number": ref_no,
            "project_id": project.id,
            "compliance_score": project.compliance_score,
            "reason": "Statutory Show-Cause Notice issued for critical attendance collapse and CCTV discrepancy.",
            "response_deadline": deadline.strftime("%Y-%m-%d")
        }
    )

    return {
        "success": True,
        "notice_data": {
            "reference_number": ref_no,
            "issued_date": now.strftime("%d %B %Y"),
            "response_deadline": deadline.strftime("%d %B %Y (5:00 PM IST)"),
            "ministry_header": "MINISTRY OF SOCIAL JUSTICE & EMPOWERMENT\nGOVERNMENT OF INDIA",
            "department": "Department of Social Justice & Empowerment (Vigilance & Monitoring Wing)",
            "office_address": "Shastri Bhawan, Dr. Rajendra Prasad Road, New Delhi - 110001",
            "recipient": {
                "facility_name": project.name,
                "scheme": project.scheme,
                "organization_type": project.organization_type,
                "district": project.district,
                "state": project.state,
                "contact_person": project.contact_person,
                "contact_phone": project.contact_phone
            },
            "statutory_grounds": [
                f"1. Unexplained 70.8% collapse in verified beneficiary headcount against approved capacity of {project.capacity}.",
                f"2. Continuous discrepancy (>45%) between online attendance portal submissions and real-time CCTV AI presence observations.",
                "3. Multi-center cross-enrollment collision flagged by ArcFace 512-D Biometric De-Duplication Engine.",
                f"4. Failure to maintain mandatory biometric logs under Section 14 of Scheme Guidelines."
            ],
            "statutory_orders": [
                "A. Immediate provisional freeze on all ongoing Grant-in-Aid disbursements for Q3/Q4.",
                "B. Mandatory physical presence of Authorized Representative with original enrollment registers within 7 days.",
                "C. Surprise on-site physical biometric audit by Central PMU Zonal Inspection Team."
            ],
            "authorized_signatory": {
                "name": "Dr. Rajesh Verma, IAS",
                "designation": "Joint Secretary & Chief Vigilance Officer",
                "authority": "Ministry of Social Justice & Empowerment, Government of India"
            },
            "status": "ISSUED & LOGGED TO IMMUTABLE BLOCKCHAIN"
        }
    }
