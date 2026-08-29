from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
from models import User
from schemas import UserLogin, UserResponse

router = APIRouter(prefix="/api/auth", tags=["auth"])

@router.post("/login", response_model=UserResponse)
def login(creds: UserLogin, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == creds.email).first()
    if not user:
        # Check if matching demo email or fallback
        if "official" in creds.email:
            user = db.query(User).filter(User.role == "DoSJE Official").first()
        elif "pmu" in creds.email:
            user = db.query(User).filter(User.role == "PMU Team").first()
        elif "state" in creds.email:
            user = db.query(User).filter(User.role == "State Authority").first()
        
    if not user:
        raise HTTPException(status_code=401, detail="Invalid email or password")
    
    return user

@router.get("/users", response_model=list[UserResponse])
def get_demo_users(db: Session = Depends(get_db)):
    return db.query(User).all()
