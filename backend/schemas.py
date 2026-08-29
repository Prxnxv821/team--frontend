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
