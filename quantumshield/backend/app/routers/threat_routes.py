from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from .. import models, schemas, auth
from ..database import get_db

router = APIRouter(prefix="/api/threats", tags=["threats"])


@router.get("", response_model=List[schemas.ThreatOut])
def get_threats(db: Session = Depends(get_db), current_user: models.User = Depends(auth.get_current_user)):
    return db.query(models.Threat).order_by(models.Threat.risk_score.desc()).all()


@router.put("/{threat_id}/status", response_model=schemas.ThreatOut)
def update_threat_status(threat_id: int, payload: schemas.ThreatStatusUpdate, db: Session = Depends(get_db), current_user: models.User = Depends(auth.get_current_user)):
    threat = db.query(models.Threat).filter(models.Threat.id == threat_id).first()
    if not threat:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Threat incident not found"
        )

    old_status = threat.status
    threat.status = payload.status
    db.commit()
    db.refresh(threat)

    # Log action
    log = models.AuditLog(
        username=current_user.email,
        action="Threat Status Changed",
        severity="INFO" if payload.status in ["Dismissed", "Investigating"] else "WARNING",
        details=f"Threat for user {threat.user_name} changed from {old_status} to {payload.status}"
    )
    db.add(log)
    db.commit()

    return threat


@router.post("/{threat_id}/isolate", response_model=schemas.ThreatOut)
def isolate_endpoint(threat_id: int, db: Session = Depends(get_db), current_user: models.User = Depends(auth.get_current_user)):
    threat = db.query(models.Threat).filter(models.Threat.id == threat_id).first()
    if not threat:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Threat incident not found"
        )

    threat.status = "Isolated"
    
    # Also find corresponding User and suspend/isolate them
    if threat.user_name:
        user = db.query(models.User).filter(models.User.name == threat.user_name).first()
        if user:
            user.status = "Isolated"
            user.risk_score = min(100, user.risk_score + 15)

    db.commit()
    db.refresh(threat)

    # Log action
    log = models.AuditLog(
        username=current_user.email,
        action="Endpoint Isolated",
        severity="CRITICAL",
        details=f"Isolated network endpoint/device for user {threat.user_name} due to anomaly: {threat.anomaly_details}"
    )
    db.add(log)
    db.commit()

    return threat


@router.post("/{threat_id}/logout", response_model=schemas.ThreatOut)
def force_logout(threat_id: int, db: Session = Depends(get_db), current_user: models.User = Depends(auth.get_current_user)):
    threat = db.query(models.Threat).filter(models.Threat.id == threat_id).first()
    if not threat:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Threat incident not found"
        )

    # Mark user status as Suspended or force sessions to expire
    if threat.user_name:
        user = db.query(models.User).filter(models.User.name == threat.user_name).first()
        if user:
            user.status = "Suspended"

    db.commit()
    db.refresh(threat)

    # Log action
    log = models.AuditLog(
        username=current_user.email,
        action="Force User Logout",
        severity="WARNING",
        details=f"Forced termination of active sessions for user {threat.user_name}"
    )
    db.add(log)
    db.commit()

    return threat
