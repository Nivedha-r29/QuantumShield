from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from .. import models, schemas, auth
from ..database import get_db

router = APIRouter(prefix="/api/users", tags=["users"])


@router.get("", response_model=List[schemas.UserOut])
def get_users(db: Session = Depends(get_db), current_user: models.User = Depends(auth.get_current_user)):
    return db.query(models.User).order_by(models.User.risk_score.desc()).all()


@router.post("", response_model=schemas.UserOut, status_code=status.HTTP_201_CREATED)
def create_user(payload: schemas.UserCreateRequest, db: Session = Depends(get_db), current_user: models.User = Depends(auth.get_current_user)):
    # Only Admin can create users
    if current_user.role != "Admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only administrators can manage users"
        )
        
    existing = db.query(models.User).filter(models.User.email == payload.email).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Email already registered"
        )

    user = models.User(
        name=payload.name,
        email=payload.email,
        password_hash=auth.hash_password(payload.password),
        role=payload.role,
        status="Active",
        risk_score=0
    )
    db.add(user)
    db.commit()
    db.refresh(user)

    # Log action
    log = models.AuditLog(
        username=current_user.email,
        action="User Created",
        severity="INFO",
        details=f"Created user {user.name} ({user.email}) with role {user.role}"
    )
    db.add(log)
    db.commit()

    return user


@router.put("/{user_id}", response_model=schemas.UserOut)
def update_user(user_id: int, payload: schemas.UserUpdateRequest, db: Session = Depends(get_db), current_user: models.User = Depends(auth.get_current_user)):
    # Only Admin can update user configurations
    if current_user.role != "Admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only administrators can modify users"
        )

    user = db.query(models.User).filter(models.User.id == user_id).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )

    details_list = []
    if payload.role is not None and payload.role != user.role:
        details_list.append(f"role updated from {user.role} to {payload.role}")
        user.role = payload.role
        
    if payload.status is not None and payload.status != user.status:
        details_list.append(f"status updated from {user.status} to {payload.status}")
        user.status = payload.status
        
    if payload.risk_score is not None and payload.risk_score != user.risk_score:
        details_list.append(f"risk score updated from {user.risk_score} to {payload.risk_score}")
        user.risk_score = payload.risk_score

    if details_list:
        db.commit()
        db.refresh(user)
        
        # Log action
        log = models.AuditLog(
            username=current_user.email,
            action="User Profile Modified",
            severity="WARNING" if "status" in ";".join(details_list) else "INFO",
            details=f"Modified {user.email}: {', '.join(details_list)}"
        )
        db.add(log)
        db.commit()
    
    return user


@router.delete("/{user_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_user(user_id: int, db: Session = Depends(get_db), current_user: models.User = Depends(auth.get_current_user)):
    if current_user.role != "Admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only administrators can delete users"
        )

    user = db.query(models.User).filter(models.User.id == user_id).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
        
    if user.id == current_user.id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="You cannot delete your own account"
        )

    db.delete(user)
    db.commit()

    # Log action
    log = models.AuditLog(
        username=current_user.email,
        action="User Deleted",
        severity="WARNING",
        details=f"Permanently deleted user {user.name} ({user.email})"
    )
    db.add(log)
    db.commit()

    return None
