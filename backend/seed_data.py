import datetime
import random
from sqlalchemy.orm import Session
from database import Base, engine, SessionLocal
from models import Project, PMUTeam, Inspection, AttendanceLog, Anomaly, VCSession, Alert, User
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

    # Check if already seeded
    if db.query(Project).count() >= 70:
        print("Database already populated with realistic dataset.")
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

    db.close()

if __name__ == "__main__":
    seed_database()
