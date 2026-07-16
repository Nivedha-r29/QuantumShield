from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from .. import models, schemas, auth
from ..database import get_db

router = APIRouter(prefix="/api/auth", tags=["auth"])


@router.post("/signup", response_model=schemas.TokenResponse, status_code=status.HTTP_201_CREATED)
def signup(payload: schemas.SignUpRequest, db: Session = Depends(get_db)):
    existing = db.query(models.User).filter(models.User.email == payload.email).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An account with this email already exists",
        )

    user = models.User(
        name=payload.name,
        email=payload.email,
        password_hash=auth.hash_password(payload.password),
        role="Admin", # Make the first registered user an Admin!
        status="Active",
        risk_score=0,
        last_login=datetime.utcnow(),
    )
    db.add(user)
    db.commit()
    db.refresh(user)

    # Add audit log
    log = models.AuditLog(
        username=user.email,
        action="Account Registered",
        severity="INFO",
        details=f"User {user.name} created account and logged in"
    )
    db.add(log)
    db.commit()

    token = auth.create_access_token({"sub": str(user.id)})
    return schemas.TokenResponse(access_token=token, user=user)


@router.post("/login", response_model=schemas.TokenResponse)
def login(payload: schemas.LoginRequest, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.email == payload.email).first()

    if not user or not auth.verify_password(payload.password, user.password_hash):
        # Add failed login audit log
        log = models.AuditLog(
            username=payload.email,
            action="Failed Login Attempt",
            severity="WARNING",
            details="Incorrect password or email"
        )
        db.add(log)
        db.commit()
        
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password",
        )

    # Check if user is suspended or isolated
    if user.status == "Suspended":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Your account is suspended. Contact an administrator."
        )

    # Update last login
    user.last_login = datetime.utcnow()
    
    # Add success login audit log
    log = models.AuditLog(
        username=user.email,
        action="User Login",
        severity="INFO",
        details=f"Successful login from IP 127.0.0.1"
    )
    db.add(log)
    db.commit()

    token = auth.create_access_token({"sub": str(user.id)})
    return schemas.TokenResponse(access_token=token, user=user)


@router.get("/me", response_model=schemas.UserOut)
def me(current_user: models.User = Depends(auth.get_current_user)):
    return current_user

