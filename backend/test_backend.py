import sys
import os

# Add current dir to sys.path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from fastapi.testclient import TestClient
from main import app

client = TestClient(app)

def test_root():
    res = client.get("/")
    assert res.status_code == 200
    assert res.json()["platform"] == "DoSJE Smart Monitor"
    print("[PASS] Root endpoint passed")

def test_auth():
    res = client.post("/api/auth/login", json={"email": "official@dosje.gov.in", "password": "demo123"})
    assert res.status_code == 200
    assert res.json()["role"] == "DoSJE Official"
    print("[PASS] Auth login passed")

def test_projects():
    res = client.get("/api/projects")
    assert res.status_code == 200
    data = res.json()
    assert data["total"] >= 70
    assert len(data["projects"]) > 0
    print(f"[PASS] Projects list passed ({data['total']} projects found)")

def test_anomalies():
    res = client.get("/api/anomalies")
    assert res.status_code == 200
    data = res.json()
    assert data["count"] >= 4
    print(f"[PASS] AI Anomalies verified ({data['count']} active anomalies found)")

def test_scatter():
    res = client.get("/api/anomalies/scatter-data")
    assert res.status_code == 200
    assert len(res.json()) >= 70
    print("[PASS] AI Scatter chart dataset passed")

def test_auto_assignment():
    res = client.post("/api/assignments/auto")
    assert res.status_code == 200
    data = res.json()
    assert data["success"] is True
    assert "Assigned to" in data["reason"]
    print(f"[PASS] Smart Assignment verified: {data['pmu_team_name']} for project '{data['project_name']}'")

def test_inspection_submission():
    # Submit a test inspection
    payload = {
        "project_id": 1,
        "geo_latitude": 26.8617,
        "geo_longitude": 80.9262,
        "checklist_score": 90.0,
        "notes": "Automated backend verification test",
        "evidence_path": "test_evidence.jpg",
        "verified_beneficiaries": 45,
        "verified_staff": 5,
        "facility_rating": "Satisfactory",
        "beneficiaries_present": True,
        "staff_available": True,
        "facility_operational": True,
        "documents_available": True,
        "services_delivered": True
    }
    res = client.post("/api/inspections/submit", json=payload)
    assert res.status_code == 200
    assert res.json()["success"] is True
    print("[PASS] Mobile inspection submission and geofencing passed")

def test_analytics():
    res = client.get("/api/analytics/overview")
    assert res.status_code == 200
    data = res.json()
    assert data["total_projects"] >= 70
    assert data["proxy_functioning_reduced"] >= 14
    print(f"[PASS] Analytics overview passed (Proxy cases reduced: {data['proxy_functioning_reduced']})")

def test_demo_scenario():
    # Test step 1 and step 2
    res1 = client.post("/api/demo/scenario/step/1")
    assert res1.status_code == 200
    res2 = client.post("/api/demo/scenario/step/2")
    assert res2.status_code == 200
    print("[PASS] Demo Scenario step execution passed")

if __name__ == "__main__":
    print("Running DoSJE Smart Monitor Backend Verification Tests...")
    test_root()
    test_auth()
    test_projects()
    test_anomalies()
    test_scatter()
    test_auto_assignment()
    test_inspection_submission()
    test_analytics()
    test_demo_scenario()
    print("\nALL BACKEND TESTS PASSED SUCCESSFULLY!")
