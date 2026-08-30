import datetime
import random
from sqlalchemy.orm import Session
from database import Base, engine, SessionLocal
from models import (
    Project, PMUTeam, Inspection, AttendanceLog, Anomaly, VCSession, Alert, User,
    Camera, MonitoringEvent, CCTVObservation, Evidence, Beneficiary, BiometricMatch,
    Grievance, ForensicAuditLog
)
from ai_engine import run_isolation_forest_pipeline

INDIAN_STATES_DATA = [
    {"state": "Maharashtra", "districts": ["Pune", "Mumbai Suburban", "Nagpur", "Nashik", "Aurangabad", "Solapur", "Thane", "Amravati"], "base_lat": 19.7515, "base_lng": 75.7139},
    {"state": "Uttar Pradesh", "districts": ["Lucknow", "Varanasi", "Kanpur Nagar", "Agra", "Prayagraj", "Meerut", "Bareilly", "Gorakhpur"], "base_lat": 26.8467, "base_lng": 80.9462},
    {"state": "Tamil Nadu", "districts": ["Chennai", "Coimbatore", "Madurai", "Salem", "Tiruchirappalli", "Tirunelveli", "Vellore"], "base_lat": 11.1271, "base_lng": 78.6569},
    {"state": "Karnataka", "districts": ["Bengaluru Urban", "Mysuru", "Hubballi-Dharwad", "Mangaluru", "Belagavi", "Kalaburagi"], "base_lat": 15.3173, "base_lng": 75.7139},
    {"state": "Rajasthan", "districts": ["Jaipur", "Jodhpur", "Udaipur", "Kota", "Bikaner", "Ajmer", "Alwar"], "base_lat": 27.0238, "base_lng": 74.2179},
    {"state": "West Bengal", "districts": ["Kolkata", "Howrah", "North 24 Parganas", "Siliguri", "Asansol", "Durgapur"], "base_lat": 22.9868, "base_lng": 87.8550},
    {"state": "Madhya Pradesh", "districts": ["Bhopal", "Indore", "Jabalpur", "Gwalior", "Ujjain", "Sagar"], "base_lat": 22.9734, "base_lng": 78.6569},
    {"state": "Gujarat", "districts": ["Ahmedabad", "Surat", "Vadodara", "Rajkot", "Bhavnagar", "Jamnagar"], "base_lat": 22.2587, "base_lng": 71.1924},
    {"state": "Bihar", "districts": ["Patna", "Gaya", "Muzaffarpur", "Bhagalpur", "Darbhanga", "Purnia"], "base_lat": 25.0961, "base_lng": 85.3131},
    {"state": "Odisha", "districts": ["Bhubaneswar", "Cuttack", "Rourkela", "Sambalpur", "Berhampur"], "base_lat": 20.9517, "base_lng": 85.0985},
    {"state": "Delhi", "districts": ["Central Delhi", "South Delhi", "North East Delhi", "West Delhi", "New Delhi"], "base_lat": 28.6139, "base_lng": 77.2090},
    {"state": "Telangana", "districts": ["Hyderabad", "Warangal", "Nizamabad", "Karimnagar", "Khammam"], "base_lat": 18.1124, "base_lng": 79.0193},
    {"state": "Assam", "districts": ["Kamrup Metropolitan", "Dibrugarh", "Silchar", "Jorhat", "Nagaon"], "base_lat": 26.2006, "base_lng": 92.9376},
    {"state": "Punjab", "districts": ["Amritsar", "Ludhiana", "Jalandhar", "Patiala", "Bathinda"], "base_lat": 31.1471, "base_lng": 75.3412},
    {"state": "Kerala", "districts": ["Thiruvananthapuram", "Ernakulam", "Kozhikode", "Thrissur", "Kollam"], "base_lat": 10.8505, "base_lng": 76.2711}
]

SCHEMES = [
    {"name": "PM-AJAY", "type": "SC Skill & Community Livelihood Center", "capacity": 60},
    {"name": "SMILE", "type": "Transgender & Beggar Rehabilitation Shelter", "capacity": 40},
    {"name": "DDRS", "type": "Deendayal Special School & Divyang Rehabilitation", "capacity": 50},
    {"name": "NAPDDR", "type": "Integrated Rehabilitation Centre for Addicts (IRCA)", "capacity": 45},
    {"name": "Senior Citizen Homes", "type": "Atal Vayo Continuous Care Old Age Home", "capacity": 55},
    {"name": "SHREYAS", "type": "SC Higher Education & Coaching Institute", "capacity": 70},
    {"name": "SRESHTA", "type": "Residential High School for Meritorious SC Students", "capacity": 80},
    {"name": "PM-DAKSH", "type": "Vocational Upskilling & Training Center", "capacity": 65}
]

PROJECT_PREFIXES = [
    "Aastha", "Jagriti", "Sanjeevani", "Prerna", "Samarth", "Navchetna", "Udaan", "Swavalamban",
    "Sahyog", "Vikas", "Divya", "Adarsh", "Jyoti", "Kalyan", "Sneha", "Nirmal", "Suraksha",
    "Mukti", "Chetna", "Samarpan", "Manav", "Janseva", "Shraddha", "Sankalp", "Uday"
]

def seed_database():
    """
    Creates tables and seeds 75 realistic projects + PMU teams + attendance + inspections + alerts.
    """
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()

    # Check if already seeded with projects, but ensure CCTV & Biometrics are populated
    if db.query(Project).count() >= 70:
        print("Projects already populated. Checking CCTV, Biometrics, Grievances & Security telemetry...")
        if db.query(Camera).count() == 0:
            seed_cctv_telemetry(db)
        if db.query(Beneficiary).count() == 0:
            seed_beneficiary_biometrics(db)
        if db.query(Grievance).count() == 0:
            from routers.grievances import seed_sample_grievances
            seed_sample_grievances(db)
        if db.query(ForensicAuditLog).count() == 0:
            from routers.security import seed_sample_audit_logs
            seed_sample_audit_logs(db)
        db.close()
        return

    print("Seeding database with 75 realistic DoSJE projects and realistic telemetry...")

    # 1. Seed Users
    users = [
        User(email="official@dosje.gov.in", name="Dr. Rajesh Verma", role="DoSJE Official", region="National", password_hash="demo123"),
        User(email="pmu@dosje.gov.in", name="Vikram Rathore", role="PMU Team", region="West", password_hash="demo123"),
        User(email="state@dosje.gov.in", name="Smt. Priya Sharma", role="State Authority", region="Maharashtra", password_hash="demo123")
    ]
    db.add_all(users)
    db.commit()

    # 2. Seed PMU Teams
    pmu_teams = [
        PMUTeam(name="PMU Team North-1", assigned_region="North", availability="Available", inspector_count=4, lead_inspector="Inspector A. K. Mishra", contact_email="pmu.north1@dosje.gov.in", phone="+91 11 2338 1001"),
        PMUTeam(name="PMU Team North-2", assigned_region="North", availability="Available", inspector_count=3, lead_inspector="Inspector Rakesh Singh", contact_email="pmu.north2@dosje.gov.in", phone="+91 11 2338 1002"),
        PMUTeam(name="PMU Team West-1", assigned_region="West", availability="Available", inspector_count=4, lead_inspector="Inspector Vikram Rathore", contact_email="pmu.west1@dosje.gov.in", phone="+91 22 2200 2001"),
        PMUTeam(name="PMU Team West-2", assigned_region="West", availability="Available", inspector_count=3, lead_inspector="Inspector Sneha Patil", contact_email="pmu.west2@dosje.gov.in", phone="+91 22 2200 2002"),
        PMUTeam(name="PMU Team South-1", assigned_region="South", availability="Available", inspector_count=4, lead_inspector="Inspector K. Sundaram", contact_email="pmu.south1@dosje.gov.in", phone="+91 80 2500 3001"),
        PMUTeam(name="PMU Team East-1", assigned_region="East", availability="Available", inspector_count=4, lead_inspector="Inspector Sourav Banerjee", contact_email="pmu.east1@dosje.gov.in", phone="+91 33 2400 4001"),
        PMUTeam(name="PMU Team Central-1", assigned_region="Central", availability="Available", inspector_count=3, lead_inspector="Inspector Manoj Tiwari", contact_email="pmu.central1@dosje.gov.in", phone="+91 755 260 5001"),
        PMUTeam(name="PMU Team North-East-1", assigned_region="North-East", availability="Available", inspector_count=3, lead_inspector="Inspector Bipul Das", contact_email="pmu.ne1@dosje.gov.in", phone="+91 361 270 6001")
    ]
    db.add_all(pmu_teams)
    db.commit()

    # 3. Seed the 4 Deliberate High-Risk AI Cases
    high_risk_projects = [
        # Case 1: Proxy Functioning (Sudden 48% drop, 68 days without inspection)
        {
            "name": "Aastha Drug De-Addiction & IRCA Centre",
            "scheme": "NAPDDR",
            "organization_type": "Integrated Rehabilitation Centre for Addicts (IRCA)",
            "state": "Uttar Pradesh",
            "district": "Lucknow",
            "latitude": 26.8467 + 0.015,
            "longitude": 80.9462 - 0.020,
            "compliance_score": 42.0,
            "risk_category": "High",
            "status": "Flagged",
            "capacity": 50,
            "current_beneficiaries": 18,
            "case_type": "proxy_drop"
        },
        # Case 2: Ghost Attendance / Zero Variance (Robotic flat 45/45 for 30 consecutive days)
        {
            "name": "Jagriti Divyang Special Vocational School",
            "scheme": "DDRS",
            "organization_type": "Deendayal Special School & Divyang Rehabilitation",
            "state": "Maharashtra",
            "district": "Pune",
            "latitude": 18.5204 + 0.012,
            "longitude": 73.8567 + 0.018,
            "compliance_score": 58.0,
            "risk_category": "High",
            "status": "Flagged",
            "capacity": 45,
            "current_beneficiaries": 45,
            "case_type": "zero_variance"
        },
        # Case 3: Continuous Deterioration (Compliance slid from 88 to 38, recurring alerts)
        {
            "name": "Sanjeevani Vayo Continuous Care Home",
            "scheme": "Senior Citizen Homes",
            "organization_type": "Atal Vayo Continuous Care Old Age Home",
            "state": "Bihar",
            "district": "Patna",
            "latitude": 25.5941 + 0.008,
            "longitude": 85.1376 - 0.014,
            "compliance_score": 38.5,
            "risk_category": "High",
            "status": "Flagged",
            "capacity": 60,
            "current_beneficiaries": 32,
            "case_type": "deteriorating"
        },
        # Case 4: Long Inspection Gap (95 days overdue, erratic attendance)
        {
            "name": "Prerna SC Skill & Livelihood Institute",
            "scheme": "PM-AJAY",
            "organization_type": "SC Skill & Community Livelihood Center",
            "state": "Rajasthan",
            "district": "Jaipur",
            "latitude": 26.9124 - 0.015,
            "longitude": 75.7873 + 0.022,
            "compliance_score": 51.0,
            "risk_category": "High",
            "status": "Flagged",
            "capacity": 70,
            "current_beneficiaries": 34,
            "case_type": "overdue_gap"
        }
    ]

    created_projects = []

    # Insert the 4 deliberate cases first
    for item in high_risk_projects:
        case_type = item.pop("case_type")
        proj = Project(**item)
        db.add(proj)
        db.commit()
        db.refresh(proj)
        created_projects.append((proj, case_type))

    # 4. Generate Remaining ~71 Realistic Projects across Indian States
    total_needed = 75 - len(high_risk_projects)
    for i in range(total_needed):
        state_info = INDIAN_STATES_DATA[i % len(INDIAN_STATES_DATA)]
        district = random.choice(state_info["districts"])
        scheme_info = SCHEMES[i % len(SCHEMES)]
        prefix = PROJECT_PREFIXES[i % len(PROJECT_PREFIXES)]
        
        # Risk distribution: 65% Low, 25% Medium, 10% High
        rand_val = random.random()
        if rand_val < 0.68:
            risk = "Low"
            compliance = round(random.uniform(82.0, 98.5), 1)
            status = "Active"
        elif rand_val < 0.90:
            risk = "Medium"
            compliance = round(random.uniform(65.0, 81.0), 1)
            status = "Active"
        else:
            risk = "High"
            compliance = round(random.uniform(45.0, 64.0), 1)
            status = "Flagged"

        lat_jitter = random.uniform(-0.18, 0.18)
        lng_jitter = random.uniform(-0.18, 0.18)

        capacity = scheme_info["capacity"]
        cur_beneficiaries = int(capacity * (compliance / 100.0) * random.uniform(0.9, 1.05))
        cur_beneficiaries = max(5, min(capacity, cur_beneficiaries))

        proj_name = f"{prefix} {scheme_info['type']} ({district})"
        proj = Project(
            name=proj_name,
            scheme=scheme_info["name"],
            organization_type=scheme_info["type"],
            state=state_info["state"],
            district=district,
            latitude=round(state_info["base_lat"] + lat_jitter, 4),
            longitude=round(state_info["base_lng"] + lng_jitter, 4),
            compliance_score=compliance,
            risk_category=risk,
            status=status,
            capacity=capacity,
            current_beneficiaries=cur_beneficiaries,
            contact_person=f"{prefix} Director",
            contact_phone=f"+91 9{random.randint(100000000, 999999999)}"
        )
        db.add(proj)
        db.commit()
        db.refresh(proj)
        created_projects.append((proj, "normal"))

    print(f"Created {len(created_projects)} projects.")

    # 5. Generate 30-Day Attendance Logs for each project
    now = datetime.datetime.utcnow()
    all_attendance_logs = []
    
    for proj, case_type in created_projects:
        cap = proj.capacity
        for day_offset in range(30, 0, -1):
            log_date = now - datetime.timedelta(days=day_offset)

            if case_type == "proxy_drop":
                # First 16 days normal (~46), then drops sharply to ~18
                if day_offset > 14:
                    attendance = int(cap * random.uniform(0.88, 0.96))
                else:
                    attendance = int(cap * random.uniform(0.32, 0.42))
            elif case_type == "zero_variance":
                # Exact identical flat 45 everyday
                attendance = 45
            elif case_type == "deteriorating":
                # Declines gradually from 52 down to 28
                factor = 0.85 - ((30 - day_offset) / 30.0) * 0.45
                attendance = max(10, int(cap * factor + random.randint(-1, 1)))
            elif case_type == "overdue_gap":
                # High erratic swings (30 -> 12 -> 45 -> 15)
                attendance = int(cap * random.choice([0.25, 0.70, 0.35, 0.80, 0.40]))
            else:
                # Normal variation around compliance rate
                base_ratio = proj.compliance_score / 100.0
                attendance = int(cap * base_ratio * random.uniform(0.92, 1.04))
                attendance = max(5, min(cap, attendance))

            all_attendance_logs.append(AttendanceLog(
                project_id=proj.id,
                date=log_date,
                expected_beneficiaries=cap,
                actual_attendance=attendance
            ))

    db.bulk_save_objects(all_attendance_logs)
    db.commit()
    print("Seeded 30-day attendance telemetry for all projects.")

    # 6. Seed Historical Inspections
    all_teams = db.query(PMUTeam).all()
    for proj, case_type in created_projects:
        # Determine inspection history
        team = random.choice(all_teams)
        if case_type in ["proxy_drop", "overdue_gap"]:
            days_ago = random.randint(65, 95)
        elif case_type in ["zero_variance", "deteriorating"]:
            days_ago = random.randint(45, 60)
        else:
            days_ago = random.randint(10, 40)

        insp_date = now - datetime.timedelta(days=days_ago)
        score = proj.compliance_score + random.uniform(-5.0, 5.0)
        score = max(30.0, min(99.0, score))

        rating = "Excellent" if score > 85 else "Satisfactory" if score > 70 else "Fair" if score > 50 else "Poor"

        insp = Inspection(
            project_id=proj.id,
            pmu_team_id=team.id,
            inspection_date=insp_date,
            geo_latitude=proj.latitude + random.uniform(-0.0005, 0.0005),
            geo_longitude=proj.longitude + random.uniform(-0.0005, 0.0005),
            geofence_matched=True,
            checklist_score=round(score, 1),
            notes=f"Quarterly physical verification completed. Infrastructure condition: {rating}. Verified {proj.current_beneficiaries} beneficiaries.",
            status="Completed",
            verified_beneficiaries=proj.current_beneficiaries,
            verified_staff=random.randint(4, 10),
            facility_rating=rating
        )
        db.add(insp)

    db.commit()

    # 7. Seed Initial Governance Alerts
    seed_alerts = [
        Alert(
            project_id=1,
            alert_type="Proxy Functioning",
            severity="Critical",
            message="Attendance dropped by 48% over the past 14 days with no field inspection in 68 days (Aastha IRCA Centre, Lucknow).",
            created_at=now - datetime.timedelta(hours=3),
            resolved=False
        ),
        Alert(
            project_id=2,
            alert_type="Ghost Attendance",
            severity="High",
            message="Robotic constant attendance (45/45) reported consecutively for 30 days without variance (Jagriti Special School, Pune).",
            created_at=now - datetime.timedelta(hours=8),
            resolved=False
        ),
        Alert(
            project_id=3,
            alert_type="Score Deterioration",
            severity="Critical",
            message="Compliance score declined to 38.5% with multiple recurring facility deficiency notices (Sanjeevani Care Home, Patna).",
            created_at=now - datetime.timedelta(hours=14),
            resolved=False
        ),
        Alert(
            project_id=4,
            alert_type="Inspection Overdue",
            severity="High",
            message="Project inspection overdue by 95 days violating mandatory bi-monthly audit mandate (Prerna Skill Institute, Jaipur).",
            created_at=now - datetime.timedelta(hours=22),
            resolved=False
        )
    ]
    db.add_all(seed_alerts)
    db.commit()

    # 8. Seed Random VC Sessions Log
    roles_pool = ["Project Incharge", "Center Manager", "Staff Instructor", "Beneficiary Representative", "Resident Medical Officer"]
    for i in range(12):
        rand_proj = random.choice(created_projects)[0]
        status = "Verified" if random.random() > 0.25 else "Missed" if random.random() > 0.5 else "Escalated"
        role = random.choice(roles_pool)
        vc = VCSession(
            project_id=rand_proj.id,
            participant_role=role,
            participant_name=f"Demo {role.split()[0]} {i+1}",
            timestamp=now - datetime.timedelta(days=random.randint(0, 15), hours=random.randint(1, 12)),
            status=status,
            verification_notes=f"Surprise video check conducted by central DoSJE monitoring desk. Headcount visually verified.",
            duration_seconds=random.randint(120, 300)
        )
        db.add(vc)
    db.commit()

    # 9. Run Initial scikit-learn Isolation Forest Pipeline
    print("Running initial Isolation Forest Anomaly Detection...")
    run_isolation_forest_pipeline(db)
    print("Initial Isolation Forest Anomaly Detection finished successfully.")

    # 10. Seed CCTV Telemetry
    seed_cctv_telemetry(db)

    db.close()


def seed_cctv_telemetry(db: Session):
    """
    Seeds 4 cameras per project, historical monitoring events, CCTV presence observations,
    evidence snapshots, and automated CCTV alerts.
    """
    projects = db.query(Project).all()
    if not projects:
        return

    print(f"Seeding CCTV surveillance infrastructure across {len(projects)} facilities...")
    now = datetime.datetime.utcnow()

    camera_templates = [
        {"code": "CAM-01", "name": "Main Entrance", "location": "Main Entrance"},
        {"code": "CAM-02", "name": "Activity Hall", "location": "Activity Hall"},
        {"code": "CAM-03", "name": "Training Center", "location": "Training Center"},
        {"code": "CAM-04", "name": "Dining Area", "location": "Dining Area"},
    ]

    all_cameras = []
    all_events = []
    all_observations = []
    all_evidence = []
    all_cctv_alerts = []

    for proj in projects:
        is_high_risk = proj.risk_category == "High" or proj.id in [1, 2, 3, 4]
        
        # 1. Create 4 Cameras
        proj_cameras = []
        for i, t in enumerate(camera_templates):
            # Calculate simulated person count per camera
            if is_high_risk:
                # Discrepancy case: Very few people detected in core zones
                if t["code"] == "CAM-01":
                    p_count = random.randint(2, 4)
                    cam_status = "LIVE"
                elif t["code"] == "CAM-02":
                    p_count = random.randint(3, 7)
                    cam_status = "WARNING" if proj.id == 1 else "LIVE"
                elif t["code"] == "CAM-03":
                    p_count = random.randint(0, 4)
                    cam_status = "LIVE"
                else: # CAM-04
                    p_count = random.randint(1, 3)
                    cam_status = "OFFLINE" if proj.id == 3 else "LIVE"
            else:
                # Normal healthy facility
                if t["code"] == "CAM-01":
                    p_count = random.randint(4, 9)
                elif t["code"] == "CAM-02":
                    p_count = int(proj.current_beneficiaries * 0.4)
                elif t["code"] == "CAM-03":
                    p_count = int(proj.current_beneficiaries * 0.35)
                else:
                    p_count = int(proj.current_beneficiaries * 0.2)
                cam_status = "LIVE"

            cam = Camera(
                project_id=proj.id,
                camera_code=t["code"],
                camera_name=t["name"],
                location=t["location"],
                status=cam_status,
                detected_person_count=max(0, p_count),
                last_activity=now - datetime.timedelta(minutes=random.randint(1, 20)),
                resolution="1080p Full HD",
                created_at=proj.created_at
            )
            db.add(cam)
            db.commit()
            db.refresh(cam)
            proj_cameras.append(cam)

        # Total detected presence across cameras (active concurrent presence)
        total_presence = sum(c.detected_person_count for c in proj_cameras)
        reported = proj.current_beneficiaries or proj.capacity
        
        # Discrepancy %
        discrepancy = round(max(0.0, ((reported - total_presence) / max(1, reported)) * 100.0), 1)

        # CCTV Risk Score
        if is_high_risk or discrepancy > 50.0:
            mismatch_factor = min(35.0, discrepancy * 0.45)
            offline_factor = 20.0 if any(c.status == "OFFLINE" for c in proj_cameras) else 0.0
            inactivity_factor = 15.0 if any(c.detected_person_count == 0 for c in proj_cameras) else 5.0
            anomaly_factor = 14.0
            cctv_risk_score = round(min(100.0, mismatch_factor + offline_factor + inactivity_factor + anomaly_factor + 10.0), 1)
        else:
            cctv_risk_score = round(random.uniform(10.0, 28.0), 1)

        risk_factors_json = str({
            "attendance_discrepancy": round(discrepancy * 0.45, 1),
            "camera_offline": 20 if any(c.status == "OFFLINE" for c in proj_cameras) else 0,
            "unusual_inactivity": 15 if any(c.detected_person_count == 0 for c in proj_cameras) else 0,
            "previous_anomalies": 12 if is_high_risk else 0
        })

        # 2. CCTVObservation
        obs = CCTVObservation(
            camera_id=proj_cameras[1].id, # Activity hall as primary reference
            project_id=proj.id,
            reported_attendance=reported,
            detected_presence=total_presence,
            discrepancy_percentage=discrepancy,
            risk_score=cctv_risk_score,
            risk_factors=risk_factors_json,
            timestamp=now
        )
        db.add(obs)

        # 3. Chronological Monitoring Events for Timeline
        timeline_events = [
            (9, 0, "Activity Started", "Low", "🟢 Morning check-in & biometric attendance stream initialized.", proj_cameras[0]),
            (10, 30, "Headcount Observed", "Low", f"👥 Morning vocational batch active ({int(total_presence * 0.9)} persons detected).", proj_cameras[2]),
            (12, 15, "Activity Dropped", "Medium" if is_high_risk else "Low", "🟡 Midday meal transition: Hall movement shifted to dining area.", proj_cameras[3]),
            (14, 30, "No Activity Detected" if is_high_risk else "Headcount Observed", "High" if is_high_risk else "Low", "🔴 Sudden drop: 0 motion detected during scheduled post-lunch session." if is_high_risk else "🟢 Afternoon vocational evaluation in progress.", proj_cameras[1]),
            (15, 0, "Camera Offline" if is_high_risk and proj.id == 3 else "Headcount Observed", "Critical" if is_high_risk and proj.id == 3 else "Low", "⚠ Feed disconnected: Offline telemetry logged." if is_high_risk and proj.id == 3 else "🟢 Continuous surveillance stream nominal.", proj_cameras[3]),
            (16, 15, "Camera Restored" if is_high_risk and proj.id == 3 else "Activity Started", "Low", "🟢 Signal restored & AI re-synced." if is_high_risk and proj.id == 3 else "🟢 Evening recreational batch commencing.", proj_cameras[0]),
        ]

        for h, m, ev_type, sev, desc, cam_ref in timeline_events:
            ev_time = now.replace(hour=h, minute=m, second=0, microsecond=0)
            if ev_time > now:
                ev_time = ev_time - datetime.timedelta(days=1)
            
            ev = MonitoringEvent(
                camera_id=cam_ref.id,
                project_id=proj.id,
                event_type=ev_type,
                detected_person_count=cam_ref.detected_person_count,
                timestamp=ev_time,
                severity=sev,
                description=desc
            )
            db.add(ev)
            db.commit()
            db.refresh(ev)

            # 4. Evidence Snapshot for high risk
            if is_high_risk and ev_type in ["No Activity Detected", "Activity Dropped", "Camera Offline"] and len(all_evidence) < 15:
                ev_rec = Evidence(
                    project_id=proj.id,
                    camera_id=cam_ref.id,
                    event_id=ev.id,
                    evidence_path=f"cctv_snapshot_{proj.id}_{cam_ref.camera_code}.jpg",
                    thumbnail_data=f"{cam_ref.camera_name} - Discrepancy observed at {ev_time.strftime('%I:%M %p')}",
                    reason=f"Significant attendance discrepancy: {discrepancy}% gap between reported ({reported}) and detected presence ({total_presence}).",
                    timestamp=ev_time
                )
                db.add(ev_rec)

        # 5. Seed Real Alerts for High Risk Projects
        if is_high_risk and discrepancy > 40.0:
            cctv_alert = Alert(
                project_id=proj.id,
                alert_type="Significant Attendance Discrepancy",
                severity="Critical",
                message=f"CCTV AI cross-verification detected {discrepancy}% discrepancy at {proj.name}: Reported {reported} beneficiaries vs {total_presence} observed in physical zones.",
                created_at=now - datetime.timedelta(hours=random.randint(1, 4)),
                resolved=False
            )
            db.add(cctv_alert)

    db.commit()
    print("CCTV surveillance seeding complete.")


def seed_beneficiary_biometrics(db: Session):
    """
    Seeds comprehensive beneficiary biometric profiles across all 75 centers,
    including 16 intentional cross-center duplicate collisions (Ghost Beneficiaries / Multi-Center Fraud).
    """
    print("Seeding beneficiary biometrics & cross-institute duplicate clusters...")

    first_names_m = ["Rahul", "Suresh", "Amitabh", "Ramesh", "Deepak", "Manoj", "Vikas", "Rajesh", "Arun", "Sanjay", "Santosh", "Vijay", "Dinesh", "Alok", "Prakash", "Girish", "Pradeep", "Harish"]
    first_names_f = ["Pooja", "Sunita", "Anjali", "Kavita", "Priya", "Suman", "Geeta", "Neetu", "Rekha", "Meena", "Anita", "Savita", "Rashmi", "Shobha", "Vandana", "Lata", "Usha", "Mamta"]
    last_names = ["Verma", "Sharma", "Patel", "Rao", "Sen", "Kumari", "Gupta", "Singh", "Yadav", "Devi", "Das", "Joshi", "Mishra", "Patil", "Nair", "Reddy", "Choudhury", "Bose", "Pawar", "Ghosh"]

    categories = ["SC", "OBC", "Divyangjan", "Senior Citizen", "EWS", "Transgender"]

    all_projects = db.query(Project).all()
    if not all_projects:
        print("No projects found to seed beneficiaries.")
        return

    # 1. Seed general beneficiaries per project
    beneficiaries_by_proj = {}
    total_seeded = 0

    for proj in all_projects:
        proj_bens = []
        target_count = min(proj.current_beneficiaries, random.randint(25, 45))
        
        subsidy = 4500.0
        if proj.scheme in ["NAPDDR", "DDRS", "Senior Citizen Homes"]:
            subsidy = 5000.0
        elif proj.scheme in ["SMILE", "SRESHTA"]:
            subsidy = 5500.0
        elif proj.scheme in ["PM-AJAY", "PM-DAKSH", "SHREYAS"]:
            subsidy = 3800.0

        for i in range(target_count):
            gender = "Male" if random.random() > 0.45 else "Female"
            fn = random.choice(first_names_m) if gender == "Male" else random.choice(first_names_f)
            ln = random.choice(last_names)
            name = f"{fn} {ln}"
            age = random.randint(18, 68) if proj.scheme != "Senior Citizen Homes" else random.randint(62, 85)
            cat = random.choice(categories)

            # Generate realistic masked Aadhaar hash and 512-d feature vector token
            aadhaar_suffix = f"{random.randint(1000, 9999)}"
            aadhaar_hash = f"AADH-XXXX-XXXX-{aadhaar_suffix}"
            face_token = f"FACE-VEC-512D-{random.randint(100000, 999999):06X}"

            avatar = f"avatar_{(total_seeded % 12) + 1}.jpg"

            ben = Beneficiary(
                project_id=proj.id,
                name=name,
                gender=gender,
                age=age,
                aadhaar_hash=aadhaar_hash,
                facial_embedding_hash=face_token,
                avatar_url=avatar,
                category=cat,
                scheme_enrolled=proj.scheme,
                monthly_subsidy_amount=subsidy,
                status="Active",
                enrollment_date=datetime.datetime.utcnow() - datetime.timedelta(days=random.randint(30, 365))
            )
            db.add(ben)
            proj_bens.append(ben)
            total_seeded += 1

        db.commit()
        for b in proj_bens:
            db.refresh(b)
        beneficiaries_by_proj[proj.id] = proj_bens

    print(f"Seeded {total_seeded} distinct beneficiary biometric records across {len(all_projects)} centers.")

    # 2. Seed 16 Deliberate Cross-Center Duplicate Collisions (Ghost Beneficiaries / Double Grants)
    duplicate_scenarios = [
        {
            "name": "Rahul Kumar Verma",
            "gender": "Male",
            "age": 28,
            "category": "SC",
            "aadhaar": "AADH-XXXX-XXXX-9812",
            "face_token": "FACE-VEC-512D-A49F12",
            "p1_idx": 0, "p2_idx": 1, # e.g. UP / Maharashtra centers
            "match_type": "Facial Similarity",
            "similarity": 98.8,
            "distance_km": 148.0,
            "punch_time": "Center A @ 09:15 AM & Center B @ 10:30 AM (Same Date - 148 km apart)",
            "months_leakage": 12,
            "notes": "Simultaneous enrollment in NAPDDR Rehab & PM-AJAY Skill Center. Impossible physical transit in 75 mins."
        },
        {
            "name": "Pooja Devi Sharma",
            "gender": "Female",
            "age": 34,
            "category": "Divyangjan",
            "aadhaar": "AADH-XXXX-XXXX-4521",
            "face_token": "FACE-VEC-512D-E831BC",
            "p1_idx": 2, "p2_idx": 3,
            "match_type": "Biometric Hash Collision",
            "similarity": 99.4,
            "distance_km": 72.5,
            "punch_time": "Lucknow DDRS @ 08:50 AM & Kanpur PM-AJAY @ 09:40 AM (Same Date)",
            "months_leakage": 14,
            "notes": "Identical biometric fingerprint token registered at two NGO facilities under separate scheme codes."
        },
        {
            "name": "Suresh Chandra Patel",
            "gender": "Male",
            "age": 42,
            "category": "OBC",
            "aadhaar": "AADH-XXXX-XXXX-7734",
            "face_token": "FACE-VEC-512D-910DAF",
            "p1_idx": 4, "p2_idx": 5,
            "match_type": "Ghost Record Pattern",
            "similarity": 97.2,
            "distance_km": 240.0,
            "punch_time": "Jaipur Home @ 09:00 AM & Kota Workshop @ 11:15 AM (Same Date)",
            "months_leakage": 18,
            "notes": "Paper roster entry with synthetic biometric token generated to siphon quarterly maintenance subsidies."
        },
        {
            "name": "Sunita Ramesh Rao",
            "gender": "Female",
            "age": 67,
            "category": "Senior Citizen",
            "aadhaar": "AADH-XXXX-XXXX-3319",
            "face_token": "FACE-VEC-512D-4B29C1",
            "p1_idx": 6, "p2_idx": 7,
            "match_type": "Facial Similarity",
            "similarity": 96.9,
            "distance_km": 140.0,
            "punch_time": "Bengaluru Senior Home @ 07:30 AM & Mysuru Vayo Care @ 09:00 AM",
            "months_leakage": 9,
            "notes": "Senior citizen registered under two state district old age care schemes simultaneously."
        },
        {
            "name": "Amitabh Sen",
            "gender": "Male",
            "age": 29,
            "category": "SC",
            "aadhaar": "AADH-XXXX-XXXX-6102",
            "face_token": "FACE-VEC-512D-77CC83",
            "p1_idx": 8, "p2_idx": 9,
            "match_type": "Biometric Hash Collision",
            "similarity": 99.1,
            "distance_km": 18.0,
            "punch_time": "Kolkata Rehab @ 10:00 AM & Howrah Skill Hub @ 10:45 AM",
            "months_leakage": 11,
            "notes": "Dual stipend claimed across Kolkata municipal boundaries."
        },
        {
            "name": "Anjali Kumari",
            "gender": "Female",
            "age": 22,
            "category": "SC",
            "aadhaar": "AADH-XXXX-XXXX-8820",
            "face_token": "FACE-VEC-512D-318FA0",
            "p1_idx": 10, "p2_idx": 11,
            "match_type": "Facial Similarity",
            "similarity": 98.4,
            "distance_km": 102.0,
            "punch_time": "Patna Divyang Center @ 09:30 AM & Gaya Livelihood @ 11:00 AM",
            "months_leakage": 16,
            "notes": "Facial feature vector 512-d cosine similarity 0.984 with conflicting bi-weekly presence logs."
        },
        {
            "name": "Deepak Prakash Joshi",
            "gender": "Male",
            "age": 26,
            "category": "SC",
            "aadhaar": "AADH-XXXX-XXXX-1943",
            "face_token": "FACE-VEC-512D-998811",
            "p1_idx": 12, "p2_idx": 13,
            "match_type": "Ghost Record Pattern",
            "similarity": 95.8,
            "distance_km": 190.0,
            "punch_time": "Bhopal Center @ 09:00 AM & Indore Skill Hub @ 10:30 AM",
            "months_leakage": 8,
            "notes": "Ghost beneficiary record identified through stationary CCTV absence logs."
        },
        {
            "name": "Kavita Santosh Nair",
            "gender": "Female",
            "age": 31,
            "category": "OBC",
            "aadhaar": "AADH-XXXX-XXXX-5527",
            "face_token": "FACE-VEC-512D-12A45C",
            "p1_idx": 14, "p2_idx": 15,
            "match_type": "Facial Similarity",
            "similarity": 97.6,
            "distance_km": 135.0,
            "punch_time": "Chennai Shelter @ 08:45 AM & Vellore Training @ 10:15 AM",
            "months_leakage": 13,
            "notes": "SMILE scheme rehabilitation stipend double claimed."
        },
        {
            "name": "Manoj Kumar Yadav",
            "gender": "Male",
            "age": 38,
            "category": "OBC",
            "aadhaar": "AADH-XXXX-XXXX-9021",
            "face_token": "FACE-VEC-512D-882200",
            "p1_idx": 16, "p2_idx": 17,
            "match_type": "Biometric Hash Collision",
            "similarity": 99.6,
            "distance_km": 210.0,
            "punch_time": "Ahmedabad Center @ 09:20 AM & Rajkot Center @ 11:00 AM",
            "months_leakage": 15,
            "notes": "Exact Aadhaar hash collision across 2 district grant lists."
        },
        {
            "name": "Priya Vikram Patil",
            "gender": "Female",
            "age": 27,
            "category": "SC",
            "aadhaar": "AADH-XXXX-XXXX-6612",
            "face_token": "FACE-VEC-512D-55DDEE",
            "p1_idx": 18, "p2_idx": 19,
            "match_type": "Facial Similarity",
            "similarity": 98.1,
            "distance_km": 165.0,
            "punch_time": "Nagpur IRCA @ 09:10 AM & Amravati Center @ 10:40 AM",
            "months_leakage": 10,
            "notes": "High facial embedding match across adjacent Maharashtra districts."
        },
        {
            "name": "Vikas Sunder Reddy",
            "gender": "Male",
            "age": 33,
            "category": "EWS",
            "aadhaar": "AADH-XXXX-XXXX-4490",
            "face_token": "FACE-VEC-512D-33AA99",
            "p1_idx": 20, "p2_idx": 21,
            "match_type": "Ghost Record Pattern",
            "similarity": 96.3,
            "distance_km": 145.0,
            "punch_time": "Hyderabad Center @ 09:30 AM & Warangal Center @ 11:15 AM",
            "months_leakage": 12,
            "notes": "PM-DAKSH training stipend duplicate registration."
        },
        {
            "name": "Suman Devi Das",
            "gender": "Female",
            "age": 25,
            "category": "SC",
            "aadhaar": "AADH-XXXX-XXXX-8114",
            "face_token": "FACE-VEC-512D-772211",
            "p1_idx": 22, "p2_idx": 23,
            "match_type": "Facial Similarity",
            "similarity": 97.9,
            "distance_km": 178.0,
            "punch_time": "Guwahati Center @ 09:00 AM & Nagaon Center @ 10:45 AM",
            "months_leakage": 14,
            "notes": "Double enrollment across North-East zonal centers."
        },
        {
            "name": "Rajesh Bipul Choudhury",
            "gender": "Male",
            "age": 45,
            "category": "Divyangjan",
            "aadhaar": "AADH-XXXX-XXXX-3728",
            "face_token": "FACE-VEC-512D-665544",
            "p1_idx": 24, "p2_idx": 25,
            "match_type": "Biometric Hash Collision",
            "similarity": 99.2,
            "distance_km": 95.0,
            "punch_time": "Ludhiana Center @ 09:15 AM & Jalandhar Center @ 10:15 AM",
            "months_leakage": 9,
            "notes": "DDRS special education grant claimed concurrently."
        },
        {
            "name": "Geeta Ramesh Pawar",
            "gender": "Female",
            "age": 39,
            "category": "SC",
            "aadhaar": "AADH-XXXX-XXXX-5091",
            "face_token": "FACE-VEC-512D-119933",
            "p1_idx": 26, "p2_idx": 27,
            "match_type": "Facial Similarity",
            "similarity": 98.7,
            "distance_km": 120.0,
            "punch_time": "Nashik Center @ 08:50 AM & Aurangabad Center @ 10:20 AM",
            "months_leakage": 17,
            "notes": "SHREYAS coaching stipend double billed."
        },
        {
            "name": "Arun Kumar Mishra",
            "gender": "Male",
            "age": 51,
            "category": "Senior Citizen",
            "aadhaar": "AADH-XXXX-XXXX-2283",
            "face_token": "FACE-VEC-512D-884411",
            "p1_idx": 28, "p2_idx": 29,
            "match_type": "Ghost Record Pattern",
            "similarity": 96.7,
            "distance_km": 80.0,
            "punch_time": "Varanasi Home @ 09:00 AM & Prayagraj Home @ 10:10 AM",
            "months_leakage": 11,
            "notes": "Simultaneous old age maintenance allowance draw."
        },
        {
            "name": "Neetu Sunder Ghosh",
            "gender": "Female",
            "age": 29,
            "category": "Transgender",
            "aadhaar": "AADH-XXXX-XXXX-9942",
            "face_token": "FACE-VEC-512D-225577",
            "p1_idx": 30, "p2_idx": 31,
            "match_type": "Biometric Hash Collision",
            "similarity": 99.5,
            "distance_km": 110.0,
            "punch_time": "Asansol Shelter @ 09:10 AM & Durgapur Center @ 10:15 AM",
            "months_leakage": 15,
            "notes": "SMILE rehabilitation grant claimed across two municipal shelters."
        }
    ]

    match_count = 0
    total_leakage_prevented = 0.0

    for idx, sc in enumerate(duplicate_scenarios):
        p1 = all_projects[sc["p1_idx"] % len(all_projects)]
        p2 = all_projects[sc["p2_idx"] % len(all_projects)]
        if p1.id == p2.id:
            p2 = all_projects[(sc["p2_idx"] + 1) % len(all_projects)]

        subsidy = 4800.0
        leakage = subsidy * sc["months_leakage"] * 2 # Both centers siphoned
        total_leakage_prevented += leakage

        # Create Primary Beneficiary in Center 1
        ben_p1 = Beneficiary(
            project_id=p1.id,
            name=sc["name"],
            gender=sc["gender"],
            age=sc["age"],
            aadhaar_hash=sc["aadhaar"],
            facial_embedding_hash=sc["face_token"],
            avatar_url=f"avatar_{(idx % 12) + 1}.jpg",
            category=sc["category"],
            scheme_enrolled=p1.scheme,
            monthly_subsidy_amount=subsidy,
            status="Flagged_Duplicate",
            enrollment_date=datetime.datetime.utcnow() - datetime.timedelta(days=sc["months_leakage"] * 30)
        )
        db.add(ben_p1)

        # Create Duplicate Beneficiary in Center 2
        ben_p2 = Beneficiary(
            project_id=p2.id,
            name=sc["name"],
            gender=sc["gender"],
            age=sc["age"],
            aadhaar_hash=sc["aadhaar"],
            facial_embedding_hash=sc["face_token"],
            avatar_url=f"avatar_{(idx % 12) + 1}.jpg",
            category=sc["category"],
            scheme_enrolled=p2.scheme,
            monthly_subsidy_amount=subsidy,
            status="Flagged_Duplicate",
            enrollment_date=datetime.datetime.utcnow() - datetime.timedelta(days=sc["months_leakage"] * 28)
        )
        db.add(ben_p2)
        db.commit()
        db.refresh(ben_p1)
        db.refresh(ben_p2)

        # Create BiometricMatch record
        match = BiometricMatch(
            primary_beneficiary_id=ben_p1.id,
            duplicate_beneficiary_id=ben_p2.id,
            primary_project_id=p1.id,
            duplicate_project_id=p2.id,
            match_type=sc["match_type"],
            similarity_score=sc["similarity"],
            distance_between_centers_km=sc["distance_km"],
            conflicting_punch_time=sc["punch_time"],
            siphoned_grant_estimate=leakage,
            status="Flagged",
            detected_at=datetime.datetime.utcnow() - datetime.timedelta(hours=idx * 6),
            notes=sc["notes"]
        )
        db.add(match)

        # Flag Project risk
        if p1.risk_category == "Low":
            p1.risk_category = "Medium"
        if p2.risk_category == "Low":
            p2.risk_category = "Medium"

        # Create Alert
        bio_alert = Alert(
            project_id=p1.id,
            alert_type="Biometric Duplicate Collision",
            severity="High",
            message=f"Biometric engine flagged {sc['name']} simultaneously enrolled at {p1.name} and {p2.name} ({sc['similarity']}% confidence). Grant leakage est: ₹{leakage:,.0f}.",
            created_at=datetime.datetime.utcnow() - datetime.timedelta(hours=idx * 6),
            resolved=False
        )
        db.add(bio_alert)
        match_count += 1

    db.commit()
    print(f"Biometric de-duplication seeding complete: {match_count} duplicate collisions seeded. Estimated subsidy fraud prevented: INR {total_leakage_prevented/100000:.2f} Lakhs.")


if __name__ == "__main__":
    seed_database()
