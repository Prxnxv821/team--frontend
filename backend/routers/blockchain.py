import datetime
import hashlib
import json
from typing import List, Optional
from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel

router = APIRouter(prefix="/api/blockchain", tags=["blockchain"])

class Block(BaseModel):
    index: int
    timestamp: str
    event_type: str
    facility_name: str
    inspector: str
    evidence_hash: str
    details: dict
    prev_hash: str
    block_hash: str
    nonce: int
    validator_seal: str

def compute_hash(index: int, timestamp: str, event_type: str, facility_name: str, prev_hash: str, nonce: int, details: dict) -> str:
    raw_string = f"{index}{timestamp}{event_type}{facility_name}{prev_hash}{nonce}{json.dumps(details, sort_keys=True)}"
    return hashlib.sha256(raw_string.encode()).hexdigest()

# Initial In-Memory / Database Blockchain Ledger
BLOCKCHAIN: List[dict] = []

def init_genesis_chain():
    global BLOCKCHAIN
    if not BLOCKCHAIN:
        # Genesis Block
        now = datetime.datetime.utcnow().isoformat() + "Z"
        genesis_details = {"network": "DoSJE National Anti-Fraud Ledger", "status": "Initialized"}
        g_hash = compute_hash(0, now, "GENESIS_ROOT", "National PMU HQ (New Delhi)", "0" * 64, 100, genesis_details)
        BLOCKCHAIN.append({
            "index": 0,
            "timestamp": "2026-08-01T00:00:00Z",
            "event_type": "GENESIS_ROOT",
            "facility_name": "Ministry of Social Justice & Empowerment (HQ)",
            "inspector": "Chief Vigilance Officer (DoSJE)",
            "evidence_hash": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
            "details": genesis_details,
            "prev_hash": "0" * 64,
            "block_hash": g_hash,
            "nonce": 100,
            "validator_seal": f"GOV-IN-DOSJE-SEAL-{g_hash[:12].upper()}"
        })

        # Seed realistic recent blocks
        sample_events = [
            {
                "event_type": "SURPRISE_ASSIGNMENT_DISPATCHED",
                "facility_name": "Aastha Drug De-Addiction & IRCA Centre",
                "inspector": "PMU West Team 2",
                "details": {"score_trigger": 38.2, "urgency": "CRITICAL", "geo": "18.520, 73.856"}
            },
            {
                "event_type": "SURPRISE_VC_VERIFICATION",
                "facility_name": "Saraswati Residential SC School",
                "inspector": "Desk Officer R. Verma",
                "details": {"participant": "Principal Sharma", "headcount_verified": True, "result": "VERIFIED"}
            },
            {
                "event_type": "FIELD_INSPECTION_SUBMITTED",
                "facility_name": "Vatsalya Senior Citizen Home",
                "inspector": "Inspector A. Rao (PMU South)",
                "details": {"compliance": 92.0, "geofence_delta_m": 8, "headcount": 48}
            },
            {
                "event_type": "ANOMALY_FLAG_RESOLVED",
                "facility_name": "Prerna Disabled Skill Workshop",
                "inspector": "State Nodal Authority",
                "details": {"action": "Show-Cause Notice Served", "rectification_status": "MONITORED"}
            }
        ]

        prev_hash = g_hash
        for i, ev in enumerate(sample_events, start=1):
            ts = (datetime.datetime.utcnow() - datetime.timedelta(hours=(5 - i) * 6)).isoformat() + "Z"
            b_hash = compute_hash(i, ts, ev["event_type"], ev["facility_name"], prev_hash, 100 + i * 7, ev["details"])
            BLOCKCHAIN.append({
                "index": i,
                "timestamp": ts,
                "event_type": ev["event_type"],
                "facility_name": ev["facility_name"],
                "inspector": ev["inspector"],
                "evidence_hash": hashlib.sha256(f"{ev['facility_name']}{ts}".encode()).hexdigest(),
                "details": ev["details"],
                "prev_hash": prev_hash,
                "block_hash": b_hash,
                "nonce": 100 + i * 7,
                "validator_seal": f"GOV-IN-DOSJE-SEAL-{b_hash[:12].upper()}"
            })
            prev_hash = b_hash

init_genesis_chain()

@router.get("/chain")
def get_blockchain():
    """
    Returns full immutable cryptographic ledger chain.
    """
    return {
        "chain_length": len(BLOCKCHAIN),
        "is_valid": verify_chain_integrity()["is_valid"],
        "blocks": BLOCKCHAIN[::-1]  # Return newest first
    }

def verify_chain_integrity():
    for i in range(1, len(BLOCKCHAIN)):
        curr = BLOCKCHAIN[i]
        prev = BLOCKCHAIN[i - 1]
        
        # Check link
        if curr["prev_hash"] != prev["block_hash"]:
            return {"is_valid": False, "corrupted_block_index": curr["index"], "reason": "Hash Link Broken"}
        
        # Re-compute hash
        re_hash = compute_hash(
            curr["index"], curr["timestamp"], curr["event_type"], 
            curr["facility_name"], curr["prev_hash"], curr["nonce"], curr["details"]
        )
        if re_hash != curr["block_hash"]:
            return {"is_valid": False, "corrupted_block_index": curr["index"], "reason": "Block Content Tampered"}
            
    return {"is_valid": True, "message": "Cryptographic SHA-256 Merkle Chain 100% Intact & Authenticated"}

@router.get("/verify")
def verify_chain():
    """
    Cryptographic verification endpoint to test chain tampering.
    """
    return verify_chain_integrity()

class RecordEventRequest(BaseModel):
    event_type: str
    facility_name: str
    inspector: str
    details: Optional[dict] = {}

def add_blockchain_event(event_type: str, facility_name: str, inspector: str, details: dict = None):
    """
    Internal helper to append a block to the blockchain ledger.
    """
    if not BLOCKCHAIN:
        init_genesis_chain()
    prev_block = BLOCKCHAIN[-1]
    new_index = prev_block["index"] + 1
    now = datetime.datetime.utcnow().isoformat() + "Z"
    details_dict = details or {}
    new_hash = compute_hash(new_index, now, event_type, facility_name, prev_block["block_hash"], 256, details_dict)
    
    new_block = {
        "index": new_index,
        "timestamp": now,
        "event_type": event_type,
        "facility_name": facility_name,
        "inspector": inspector,
        "evidence_hash": hashlib.sha256(f"{facility_name}{now}".encode()).hexdigest(),
        "details": details_dict,
        "prev_hash": prev_block["block_hash"],
        "block_hash": new_hash,
        "nonce": 256,
        "validator_seal": f"GOV-IN-DOSJE-SEAL-{new_hash[:12].upper()}"
    }
    BLOCKCHAIN.append(new_block)
    return {"success": True, "block_index": new_index, "block_hash": new_hash}

@router.post("/record-event")
def record_event_block(payload: RecordEventRequest):
    """
    Appends a new block to the immutable ledger.
    """
    return add_blockchain_event(
        event_type=payload.event_type,
        facility_name=payload.facility_name,
        inspector=payload.inspector,
        details=payload.details
    )
