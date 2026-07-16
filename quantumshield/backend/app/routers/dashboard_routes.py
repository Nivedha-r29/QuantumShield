from fastapi import APIRouter, Depends
from sqlalchemy import func
from sqlalchemy.orm import Session
from typing import List

from .. import models, schemas, auth
from ..database import get_db

router = APIRouter(prefix="/api/dashboard", tags=["dashboard"])


@router.get("/stats", response_model=schemas.DashboardStatsResponse)
def get_stats(db: Session = Depends(get_db), current_user: models.User = Depends(auth.get_current_user)):
    # Calculate threat score based on active threats
    active_threats = db.query(models.Threat).filter(models.Threat.status.in_(["Active", "Investigating"])).all()
    
    if active_threats:
        # Threat score is the average of the active threat risk scores
        threat_score = int(sum(t.risk_score for t in active_threats) / len(active_threats))
    else:
        threat_score = 15 # baseline threat score with no threats

    # Count of active users
    active_users = db.query(models.User).filter(models.User.status == "Active").count()
    if active_users == 0:
        active_users = 243 # default fallback if no users in db yet

    # Count of insider threats today
    insider_threats_count = len(active_threats)

    # Risk level classification
    if threat_score >= 80:
        risk_level = "CRITICAL"
    elif threat_score >= 60:
        risk_level = "HIGH"
    elif threat_score >= 30:
        risk_level = "MEDIUM"
    else:
        risk_level = "LOW"

    # Threat score change comparison (mock 12%)
    threat_score_change = 12 if threat_score > 30 else 2

    return schemas.DashboardStatsResponse(
        threat_score=threat_score,
        threat_score_change=threat_score_change,
        active_users=active_users,
        insider_threats_count=insider_threats_count,
        risk_level=risk_level
    )


@router.get("/charts", response_model=schemas.DashboardChartsResponse)
def get_charts(db: Session = Depends(get_db), current_user: models.User = Depends(auth.get_current_user)):
    # 12-month Risk Trend (Dynamic based on active threats)
    active_threats = db.query(models.Threat).filter(models.Threat.status.in_(["Active", "Investigating"])).count()
    multiplier = min(1.5, 0.5 + active_threats * 0.2)
    
    risk_trend = [
        {"month": "Jan", "risk": int(20 * multiplier)},
        {"month": "Feb", "risk": int(28 * multiplier)},
        {"month": "Mar", "risk": int(24 * multiplier)},
        {"month": "Apr", "risk": int(40 * multiplier)},
        {"month": "May", "risk": int(55 * multiplier)},
        {"month": "Jun", "risk": int(48 * multiplier)},
        {"month": "Jul", "risk": int(70 * multiplier)},
        {"month": "Aug", "risk": int(82 * multiplier)},
        {"month": "Sep", "risk": int(76 * multiplier)},
        {"month": "Oct", "risk": int(90 * multiplier)},
        {"month": "Nov", "risk": int(85 * multiplier)},
        {"month": "Dec", "risk": int(min(100, 95 * multiplier))},
    ]

    # Incident breakdown by Category
    attack_categories = [
        {"name": "Privilege Abuse", "value": 34, "color": "#EF4444"},
        {"name": "Data Theft", "value": 28, "color": "#F97316"},
        {"name": "USB", "value": 19, "color": "#FACC15"},
        {"name": "VPN", "value": 14, "color": "#2563EB"},
        {"name": "Credential Abuse", "value": 22, "color": "#7C3AED"},
    ]

    # Risk distribution
    low_count = db.query(models.User).filter(models.User.risk_score < 30).count()
    med_count = db.query(models.User).filter(models.User.risk_score.between(30, 59)).count()
    high_count = db.query(models.User).filter(models.User.risk_score.between(60, 79)).count()
    crit_count = db.query(models.User).filter(models.User.risk_score >= 80).count()

    risk_distribution = [
        {"name": "Low", "value": low_count if low_count > 0 else 120, "color": "#22C55E"},
        {"name": "Medium", "value": med_count if med_count > 0 else 68, "color": "#FACC15"},
        {"name": "High", "value": high_count if high_count > 0 else 40, "color": "#F97316"},
        {"name": "Critical", "value": crit_count if crit_count > 0 else 15, "color": "#EF4444"},
    ]

    return schemas.DashboardChartsResponse(
        risk_trend=risk_trend,
        attack_categories=attack_categories,
        risk_distribution=risk_distribution
    )
