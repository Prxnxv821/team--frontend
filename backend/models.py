import datetime
from sqlalchemy import Column, Integer, String, Float, Boolean, DateTime, ForeignKey, Text
from sqlalchemy.orm import relationship
from database import Base

class Project(Base):
    __tablename__ = "projects"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True, nullable=False)
    scheme = Column(String, index=True, nullable=False)  # e.g., PM-AJAY, SMILE, DDRS, NAPDDR, Senior Citizens, SRESHTA, PM-DAKSH
    organization_type = Column(String, nullable=False)   # NGO, Residential School, Rehab Centre, Skill Center, Old Age Home
    state = Column(String, index=True, nullable=False)
    district = Column(String, index=True, nullable=False)
    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)
    compliance_score = Column(Float, default=85.0)       # 0 - 100
    risk_category = Column(String, default="Low")        # Low, Medium, High, Critical
    status = Column(String, default="Active")            # Active, Under Review, Suspended, Flagged
    contact_person = Column(String, default="Center Incharge")
    contact_phone = Column(String, default="+91 98765 43210")
    capacity = Column(Integer, default=50)
    current_beneficiaries = Column(Integer, default=45)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    # Relationships
    inspections = relationship("Inspection", back_populates="project", cascade="all, delete-orphan")
    attendance_logs = relationship("AttendanceLog", back_populates="project", cascade="all, delete-orphan")
    anomalies = relationship("Anomaly", back_populates="project", cascade="all, delete-orphan")
    vc_sessions = relationship("VCSession", back_populates="project", cascade="all, delete-orphan")
    alerts = relationship("Alert", back_populates="project", cascade="all, delete-orphan")
    cameras = relationship("Camera", back_populates="project", cascade="all, delete-orphan")
    monitoring_events = relationship("MonitoringEvent", back_populates="project", cascade="all, delete-orphan")
    cctv_observations = relationship("CCTVObservation", back_populates="project", cascade="all, delete-orphan")
    evidence_records = relationship("Evidence", back_populates="project", cascade="all, delete-orphan")
    beneficiaries = relationship("Beneficiary", back_populates="project", cascade="all, delete-orphan")


class PMUTeam(Base):
    __tablename__ = "pmu_teams"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)                # e.g., PMU Team North-1, PMU Team West-2
    assigned_region = Column(String, nullable=False)     # North, South, East, West, Central, North-East
    availability = Column(String, default="Available")   # Available, On Field, Dispatched, Leave
    inspector_count = Column(Integer, default=3)
    lead_inspector = Column(String, default="Officer Incharge")
    contact_email = Column(String, default="pmu@dosje.gov.in")
    phone = Column(String, default="+91 11 2338 0000")

    inspections = relationship("Inspection", back_populates="pmu_team")


class Inspection(Base):
    __tablename__ = "inspections"

    id = Column(Integer, primary_key=True, index=True)
    project_id = Column(Integer, ForeignKey("projects.id"), nullable=False)
    pmu_team_id = Column(Integer, ForeignKey("pmu_teams.id"), nullable=True)
    inspection_date = Column(DateTime, default=datetime.datetime.utcnow)
    geo_latitude = Column(Float, nullable=True)
    geo_longitude = Column(Float, nullable=True)
    geofence_matched = Column(Boolean, default=True)
    checklist_score = Column(Float, default=85.0)        # 0 - 100
    notes = Column(Text, nullable=True)
    evidence_path = Column(String, nullable=True)        # path or filename of uploaded evidence
    verified_beneficiaries = Column(Integer, default=40)
    verified_staff = Column(Integer, default=5)
    facility_rating = Column(String, default="Satisfactory") # Poor, Fair, Satisfactory, Excellent
    status = Column(String, default="Scheduled")         # Scheduled, In Progress, Completed, Discrepancy Found

    project = relationship("Project", back_populates="inspections")
    pmu_team = relationship("PMUTeam", back_populates="inspections")


class AttendanceLog(Base):
    __tablename__ = "attendance_logs"

    id = Column(Integer, primary_key=True, index=True)
    project_id = Column(Integer, ForeignKey("projects.id"), nullable=False)
    date = Column(DateTime, default=datetime.datetime.utcnow)
    expected_beneficiaries = Column(Integer, default=50)
    actual_attendance = Column(Integer, default=45)

    project = relationship("Project", back_populates="attendance_logs")


class Anomaly(Base):
    __tablename__ = "anomalies"

    id = Column(Integer, primary_key=True, index=True)
    project_id = Column(Integer, ForeignKey("projects.id"), nullable=False)
    anomaly_score = Column(Float, nullable=False)        # e.g., -0.75 (negative in Isolation Forest means extreme anomaly)
    anomaly_type = Column(String, nullable=False)        # Attendance Drop, Ghost Attendance, Inspection Overdue, Score Deterioration
    explanation = Column(Text, nullable=False)
    detected_at = Column(DateTime, default=datetime.datetime.utcnow)
    status = Column(String, default="Open")              # Open, Investigating, Resolved, False Positive

    project = relationship("Project", back_populates="anomalies")


class VCSession(Base):
    __tablename__ = "vc_sessions"

    id = Column(Integer, primary_key=True, index=True)
    project_id = Column(Integer, ForeignKey("projects.id"), nullable=False)
    participant_role = Column(String, nullable=False)    # Project Incharge, Staff, Beneficiary, Medical Officer
    participant_name = Column(String, nullable=False)
    timestamp = Column(DateTime, default=datetime.datetime.utcnow)
    status = Column(String, default="Verified")          # Verified, Missed, Escalated, Pending
    verification_notes = Column(Text, nullable=True)
    duration_seconds = Column(Integer, default=180)

    project = relationship("Project", back_populates="vc_sessions")


class Alert(Base):
    __tablename__ = "alerts"

    id = Column(Integer, primary_key=True, index=True)
    project_id = Column(Integer, ForeignKey("projects.id"), nullable=False)
    alert_type = Column(String, nullable=False)          # Critical Anomaly, Inspection Due, Proxy Functioning, CCTV Inactivity
    severity = Column(String, default="High")            # Low, Medium, High, Critical
    message = Column(Text, nullable=False)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    resolved = Column(Boolean, default=False)

    project = relationship("Project", back_populates="alerts")


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True, nullable=False)
    name = Column(String, nullable=False)
    role = Column(String, nullable=False)                # DoSJE Official, PMU Team, State Authority
    region = Column(String, default="National")          # National, North, West, Maharashtra, etc.
    password_hash = Column(String, default="demo123")


class Camera(Base):
    __tablename__ = "cameras"

    id = Column(Integer, primary_key=True, index=True)
    project_id = Column(Integer, ForeignKey("projects.id"), nullable=False)
    camera_code = Column(String, nullable=False)         # e.g., CAM-01, CAM-02
    camera_name = Column(String, nullable=False)         # Main Entrance, Activity Hall, Training Center, Dining Area
    location = Column(String, nullable=False)            # Main Entrance, Activity Hall, Training Center, Dining Area
    status = Column(String, default="LIVE")              # LIVE, OFFLINE, WARNING
    detected_person_count = Column(Integer, default=0)
    last_activity = Column(DateTime, default=datetime.datetime.utcnow)
    resolution = Column(String, default="1080p Full HD")
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    project = relationship("Project", back_populates="cameras")
    monitoring_events = relationship("MonitoringEvent", back_populates="camera", cascade="all, delete-orphan")
    cctv_observations = relationship("CCTVObservation", back_populates="camera", cascade="all, delete-orphan")
    evidence_records = relationship("Evidence", back_populates="camera", cascade="all, delete-orphan")


class MonitoringEvent(Base):
    __tablename__ = "monitoring_events"

    id = Column(Integer, primary_key=True, index=True)
    camera_id = Column(Integer, ForeignKey("cameras.id"), nullable=False)
    project_id = Column(Integer, ForeignKey("projects.id"), nullable=False)
    event_type = Column(String, nullable=False)          # Activity Started, Headcount Observed, Activity Dropped, No Activity Detected, Camera Offline, Camera Restored
    detected_person_count = Column(Integer, default=0)
    timestamp = Column(DateTime, default=datetime.datetime.utcnow)
    severity = Column(String, default="Low")             # Low, Medium, High, Critical
    description = Column(Text, nullable=False)

    camera = relationship("Camera", back_populates="monitoring_events")
    project = relationship("Project", back_populates="monitoring_events")
    evidence_records = relationship("Evidence", back_populates="event", cascade="all, delete-orphan")


class CCTVObservation(Base):
    __tablename__ = "cctv_observations"

    id = Column(Integer, primary_key=True, index=True)
    camera_id = Column(Integer, ForeignKey("cameras.id"), nullable=True)
    project_id = Column(Integer, ForeignKey("projects.id"), nullable=False)
    reported_attendance = Column(Integer, nullable=False, default=50)
    detected_presence = Column(Integer, nullable=False, default=18)
    discrepancy_percentage = Column(Float, nullable=False, default=0.0)
    risk_score = Column(Float, default=50.0)             # 0 - 100
    risk_factors = Column(Text, nullable=True)           # JSON string of breakdown factors
    timestamp = Column(DateTime, default=datetime.datetime.utcnow)

    camera = relationship("Camera", back_populates="cctv_observations")
    project = relationship("Project", back_populates="cctv_observations")


class Evidence(Base):
    __tablename__ = "evidence"

    id = Column(Integer, primary_key=True, index=True)
    project_id = Column(Integer, ForeignKey("projects.id"), nullable=False)
    camera_id = Column(Integer, ForeignKey("cameras.id"), nullable=True)
    event_id = Column(Integer, ForeignKey("monitoring_events.id"), nullable=True)
    evidence_path = Column(String, nullable=False)       # Path/identifier for snapshot
    thumbnail_data = Column(Text, nullable=True)         # Visual preview metadata / SVG data
    reason = Column(Text, nullable=False)                # Attendance discrepancy detected, etc.
    timestamp = Column(DateTime, default=datetime.datetime.utcnow)

    project = relationship("Project", back_populates="evidence_records")
    camera = relationship("Camera", back_populates="evidence_records")
    event = relationship("MonitoringEvent", back_populates="evidence_records")


class Beneficiary(Base):
    __tablename__ = "beneficiaries"

    id = Column(Integer, primary_key=True, index=True)
    project_id = Column(Integer, ForeignKey("projects.id"), nullable=False)
    name = Column(String, nullable=False)
    gender = Column(String, default="Male")               # Male, Female, Other
    age = Column(Integer, default=24)
    aadhaar_hash = Column(String, index=True, nullable=False) # SHA-256 masked hash e.g. AADH-9812-XXXX
    facial_embedding_hash = Column(String, nullable=True) # 512-d feature vector hash
    avatar_url = Column(String, default="avatar_01.jpg")
    category = Column(String, default="SC")               # SC, OBC, Divyangjan, Senior Citizen, EWS
    scheme_enrolled = Column(String, nullable=False)      # NAPDDR, DDRS, PM-AJAY, Senior Citizen Homes, etc.
    monthly_subsidy_amount = Column(Float, default=4500.0)# Monthly grant allocated per beneficiary (₹)
    status = Column(String, default="Active")             # Active, Flagged_Duplicate, Ghost_Record, Suspended
    enrollment_date = Column(DateTime, default=datetime.datetime.utcnow)

    project = relationship("Project", back_populates="beneficiaries")


class BiometricMatch(Base):
    __tablename__ = "biometric_matches"

    id = Column(Integer, primary_key=True, index=True)
    primary_beneficiary_id = Column(Integer, ForeignKey("beneficiaries.id"), nullable=False)
    duplicate_beneficiary_id = Column(Integer, ForeignKey("beneficiaries.id"), nullable=False)
    primary_project_id = Column(Integer, ForeignKey("projects.id"), nullable=False)
    duplicate_project_id = Column(Integer, ForeignKey("projects.id"), nullable=False)
    match_type = Column(String, nullable=False)           # Facial Similarity, Biometric Hash Collision, Ghost Pattern
    similarity_score = Column(Float, nullable=False)      # 0.0 - 100.0% confidence
    distance_between_centers_km = Column(Float, default=0.0) # Physical distance in KM between the 2 institutes
    conflicting_punch_time = Column(String, nullable=True)# e.g., "Pune @ 09:15 AM & Mumbai @ 10:30 AM (Same Date)"
    siphoned_grant_estimate = Column(Float, default=54000.0) # Estimated leakage amount in ₹
    status = Column(String, default="Flagged")            # Flagged, Confirmed_Fraud, Grant_Frozen, Resolved, Exonerated
    detected_at = Column(DateTime, default=datetime.datetime.utcnow)
    notes = Column(Text, nullable=True)

    primary_beneficiary = relationship("Beneficiary", foreign_keys=[primary_beneficiary_id])
    duplicate_beneficiary = relationship("Beneficiary", foreign_keys=[duplicate_beneficiary_id])
    primary_project = relationship("Project", foreign_keys=[primary_project_id])
    duplicate_project = relationship("Project", foreign_keys=[duplicate_project_id])


class Grievance(Base):
    __tablename__ = "grievances"

    id = Column(Integer, primary_key=True, index=True)
    tracking_token = Column(String, unique=True, index=True, nullable=False) # e.g. GRV-2026-8912
    project_id = Column(Integer, ForeignKey("projects.id"), nullable=True)
    institution_name = Column(String, nullable=False)
    state = Column(String, default="Maharashtra")
    district = Column(String, default="Pune")
    category = Column(String, nullable=False) # Ghost Beneficiaries, Absent Staff, Substandard Food, Fund Misuse, Infrastructure Deficit
    severity = Column(String, default="High") # Low, Medium, High, Critical
    description = Column(Text, nullable=False)
    evidence_path = Column(String, nullable=True)
    is_anonymous = Column(Boolean, default=True)
    complainant_contact = Column(String, nullable=True) # Masked e.g. +91 98*** **321
    status = Column(String, default="Received") # Received, Under_Triage, PMU_Dispatched, ShowCause_Issued, Resolved
    investigation_notes = Column(Text, nullable=True)
    pmu_assigned = Column(String, nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.datetime.utcnow)

    project = relationship("Project")


class ForensicAuditLog(Base):
    __tablename__ = "forensic_audit_logs"

    id = Column(Integer, primary_key=True, index=True)
    action_type = Column(String, nullable=False) # DATA_EXPORT, BENEFICIARY_QUERY, FIELD_AUDIT, SHOW_CAUSE, BIOMETRIC_SCAN, AUTH_LOGIN
    user_email = Column(String, nullable=False)
    user_role = Column(String, nullable=False)
    ip_address = Column(String, default="10.24.18.9 (Gov-NICNET)")
    resource_accessed = Column(String, nullable=False)
    details = Column(Text, nullable=True)
    dpdp_masked = Column(Boolean, default=True)
    tamper_proof_seal = Column(String, nullable=False) # SHA-256 hash seal
    timestamp = Column(DateTime, default=datetime.datetime.utcnow)

