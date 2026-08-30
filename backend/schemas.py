import datetime
from typing import List, Optional
from pydantic import BaseModel, Field

# User & Auth
class UserLogin(BaseModel):
    email: str
    password: str

class UserResponse(BaseModel):
    id: int
    email: str
    name: str
    role: str
    region: str

    class Config:
        from_attributes = True

# Attendance Log
class AttendanceLogBase(BaseModel):
    date: datetime.datetime
    expected_beneficiaries: int
    actual_attendance: int

class AttendanceCreate(BaseModel):
    date: Optional[datetime.datetime] = None
    expected_beneficiaries: int = 50
    actual_attendance: int = 45

class AttendanceLogResponse(AttendanceLogBase):
    id: int
    project_id: int

    class Config:
        from_attributes = True

class ProjectCreate(BaseModel):
    name: str
    scheme: str
    organization_type: str
    state: str
    district: str
    latitude: float
    longitude: float
    capacity: int = 50
    current_beneficiaries: int = 45
    contact_person: Optional[str] = "Center Incharge"
    contact_phone: Optional[str] = "+91 98765 43210"

class ProjectUpdate(BaseModel):
    name: Optional[str] = None
    scheme: Optional[str] = None
    organization_type: Optional[str] = None
    state: Optional[str] = None
    district: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    capacity: Optional[int] = None
    current_beneficiaries: Optional[int] = None
    compliance_score: Optional[float] = None
    risk_category: Optional[str] = None
    status: Optional[str] = None
    contact_person: Optional[str] = None
    contact_phone: Optional[str] = None


# Inspection
class InspectionCreate(BaseModel):
    project_id: int
    pmu_team_id: Optional[int] = None
    geo_latitude: float
    geo_longitude: float
    checklist_score: float
    notes: Optional[str] = None
    evidence_path: Optional[str] = None
    verified_beneficiaries: int = 40
    verified_staff: int = 5
    facility_rating: str = "Satisfactory"
    beneficiaries_present: bool = True
    staff_available: bool = True
    facility_operational: bool = True
    documents_available: bool = True
    services_delivered: bool = True

class InspectionResponse(BaseModel):
    id: int
    project_id: int
    pmu_team_id: Optional[int] = None
    inspection_date: datetime.datetime
    geo_latitude: Optional[float] = None
    geo_longitude: Optional[float] = None
    geofence_matched: bool
    checklist_score: float
    notes: Optional[str] = None
    evidence_path: Optional[str] = None
    verified_beneficiaries: int
    verified_staff: int
    facility_rating: str
    status: str
    pmu_team_name: Optional[str] = None
    project_name: Optional[str] = None

    class Config:
        from_attributes = True

# Anomaly
class AnomalyResponse(BaseModel):
    id: int
    project_id: int
    project_name: Optional[str] = None
    state: Optional[str] = None
    district: Optional[str] = None
    scheme: Optional[str] = None
    anomaly_score: float
    anomaly_type: str
    explanation: str
    detected_at: datetime.datetime
    status: str
    risk_category: Optional[str] = None

    class Config:
        from_attributes = True

# VC Session
class VCSessionCreate(BaseModel):
    project_id: int
    participant_role: str
    participant_name: str
    status: str = "Verified"
    verification_notes: Optional[str] = None
    duration_seconds: int = 180

class VCSessionResponse(BaseModel):
    id: int
    project_id: int
    project_name: Optional[str] = None
    participant_role: str
    participant_name: str
    timestamp: datetime.datetime
    status: str
    verification_notes: Optional[str] = None
    duration_seconds: int

    class Config:
        from_attributes = True

# Alert
class AlertResponse(BaseModel):
    id: int
    project_id: int
    project_name: Optional[str] = None
    alert_type: str
    severity: str
    message: str
    created_at: datetime.datetime
    resolved: bool

    class Config:
        from_attributes = True

# PMU Team
class PMUTeamResponse(BaseModel):
    id: int
    name: str
    assigned_region: str
    availability: str
    inspector_count: int
    lead_inspector: str
    contact_email: str
    phone: str
    active_inspections_count: Optional[int] = 0

    class Config:
        from_attributes = True

# Project
class ProjectBase(BaseModel):
    name: str
    scheme: str
    organization_type: str
    state: str
    district: str
    latitude: float
    longitude: float
    compliance_score: float
    risk_category: str
    status: str
    contact_person: Optional[str] = "Center Incharge"
    contact_phone: Optional[str] = "+91 98765 43210"
    capacity: int = 50
    current_beneficiaries: int = 45

class ProjectResponse(ProjectBase):
    id: int
    created_at: datetime.datetime
    last_inspection_date: Optional[datetime.datetime] = None
    days_since_inspection: Optional[int] = None
    open_anomaly_count: Optional[int] = 0
    recent_attendance: Optional[List[AttendanceLogResponse]] = []
    inspections: Optional[List[InspectionResponse]] = []

    class Config:
        from_attributes = True

# Smart Assignment
class AutoAssignRequest(BaseModel):
    project_id: Optional[int] = None

class AutoAssignResponse(BaseModel):
    success: bool
    assignment_id: int
    project_id: int
    project_name: str
    pmu_team_id: int
    pmu_team_name: str
    reason: str
    priority_score: float
    score_breakdown: dict
    timestamp: datetime.datetime

# CCTV Simulated Feed
class CameraFeed(BaseModel):
    camera_id: str
    name: str
    location: str
    project_id: int
    project_name: str
    status: str # "LIVE", "OFFLINE", "WARNING"
    last_motion: str
    person_count: int
    alert_flag: Optional[str] = None
    stream_type: str # "Main Entrance", "Activity Hall", "Training Center", "Classroom"

# Overview KPI
class OverviewKPI(BaseModel):
    total_projects: int
    inspections_this_month: int
    active_anomalies: int
    overall_compliance_rate: float
    proxy_functioning_reduced: int
    risk_distribution: dict
    state_distribution: List[dict]
    scheme_distribution: List[dict]


# CCTV Enhanced Schemas
class CameraRead(BaseModel):
    id: int
    project_id: int
    camera_code: str
    camera_name: str
    location: str
    status: str
    detected_person_count: int
    last_activity: str
    resolution: str

    class Config:
        from_attributes = True


class MonitoringEventRead(BaseModel):
    id: int
    camera_id: int
    project_id: int
    event_type: str
    detected_person_count: int
    timestamp: str
    severity: str
    description: str

    class Config:
        from_attributes = True


class CCTVObservationRead(BaseModel):
    id: int
    camera_id: Optional[int] = None
    project_id: int
    reported_attendance: int
    detected_presence: int
    discrepancy_percentage: float
    risk_score: float
    risk_factors: Optional[str] = None
    timestamp: str

    class Config:
        from_attributes = True


class EvidenceRead(BaseModel):
    id: int
    project_id: int
    camera_id: Optional[int] = None
    event_id: Optional[int] = None
    evidence_path: str
    thumbnail_data: Optional[str] = None
    reason: str
    timestamp: str

    class Config:
        from_attributes = True


class AlertReviewRequest(BaseModel):
    reviewed_by: Optional[str] = "DoSJE Auditor"
    review_notes: Optional[str] = "Verified and marked as reviewed."


class CCTVDemoScenarioResponse(BaseModel):
    success: bool
    step_executed: str
    project_id: int
    project_name: str
    initial_presence: int
    dropped_presence: int
    reported_attendance: int
    discrepancy_pct: float
    new_risk_score: float
    alert_created: dict
    anomaly_created: dict
    evidence_created: dict
    message: str


# Biometric De-Duplication Schemas
class BeneficiaryRead(BaseModel):
    id: int
    project_id: int
    project_name: Optional[str] = None
    state: Optional[str] = None
    district: Optional[str] = None
    name: str
    gender: str
    age: int
    aadhaar_hash: str
    facial_embedding_hash: Optional[str] = None
    avatar_url: str
    category: str
    scheme_enrolled: str
    monthly_subsidy_amount: float
    status: str
    enrollment_date: str

    class Config:
        from_attributes = True


class BiometricMatchRead(BaseModel):
    id: int
    primary_beneficiary_id: int
    duplicate_beneficiary_id: int
    primary_beneficiary_name: str
    duplicate_beneficiary_name: str
    primary_project_id: int
    duplicate_project_id: int
    primary_project_name: str
    duplicate_project_name: str
    primary_state: str
    duplicate_state: str
    primary_district: str
    duplicate_district: str
    match_type: str
    similarity_score: float
    distance_between_centers_km: float
    conflicting_punch_time: Optional[str] = None
    siphoned_grant_estimate: float
    status: str
    detected_at: str
    notes: Optional[str] = None
    avatar_primary: str
    avatar_duplicate: str
    aadhaar_primary: str
    aadhaar_duplicate: str

    class Config:
        from_attributes = True


class BiometricOverviewKPI(BaseModel):
    total_scanned_beneficiaries: int
    duplicate_collisions_flagged: int
    total_subsidy_leakage_prevented_lakhs: float
    high_risk_clusters_count: int
    engine_status: str
    algorithm: str
    facial_feature_dimensions: int


class BiometricActionRequest(BaseModel):
    action: str  # CONFIRM_FRAUD, FREEZE_GRANT, DISPATCH_AUDIT, EXONERATE
    notes: Optional[str] = None
    officer_name: Optional[str] = "DoSJE Vigilance Desk"


# Grievance & Whistleblower Schemas
class GrievanceCreate(BaseModel):
    institution_name: str
    project_id: Optional[int] = None
    state: Optional[str] = "Maharashtra"
    district: Optional[str] = "Pune"
    category: str  # Ghost Beneficiaries, Absent Staff, Substandard Food, Fund Misuse, Infrastructure Deficit
    severity: Optional[str] = "High"
    description: str
    evidence_path: Optional[str] = None
    is_anonymous: bool = True
    complainant_contact: Optional[str] = None

class GrievanceResponse(BaseModel):
    id: int
    tracking_token: str
    institution_name: str
    project_id: Optional[int] = None
    state: str
    district: str
    category: str
    severity: str
    description: str
    evidence_path: Optional[str] = None
    is_anonymous: bool
    complainant_contact: Optional[str] = None
    status: str
    investigation_notes: Optional[str] = None
    pmu_assigned: Optional[str] = None
    created_at: datetime.datetime
    updated_at: datetime.datetime

    class Config:
        from_attributes = True

class GrievanceActionRequest(BaseModel):
    action: str  # DISPATCH_PMU, ISSUE_SHOW_CAUSE, RESOLVE, DISMISS
    notes: Optional[str] = None
    pmu_team_name: Optional[str] = None


# Forensic Audit Log Schemas
class ForensicAuditLogResponse(BaseModel):
    id: int
    action_type: str
    user_email: str
    user_role: str
    ip_address: str
    resource_accessed: str
    details: Optional[str] = None
    dpdp_masked: bool
    tamper_proof_seal: str
    timestamp: datetime.datetime

    class Config:
        from_attributes = True

class ForensicAuditLogCreate(BaseModel):
    action_type: str
    user_email: str
    user_role: str
    ip_address: Optional[str] = "10.24.18.9 (Gov-NICNET)"
    resource_accessed: str
    details: Optional[str] = None
    dpdp_masked: Optional[bool] = True

