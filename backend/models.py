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
