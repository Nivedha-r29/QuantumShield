import os
from datetime import datetime, timedelta

from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

from . import models, auth
from .database import engine, SessionLocal
from .routers import auth_routes, dashboard_routes, user_routes, threat_routes, audit_routes, settings_routes

load_dotenv()

# Creates all tables if they don't already exist.
models.Base.metadata.create_all(bind=engine)

# Database seeding
def seed_database():
    db: Session = SessionLocal()
    try:
        # 1. Seed system settings
        settings_count = db.query(models.SystemSetting).count()
        if settings_count == 0:
            default_settings = [
                models.SystemSetting(key="mfa_enabled", value="true"),
                models.SystemSetting(key="session_timeout", value="30"),
                models.SystemSetting(key="password_complexity", value="High"),
                models.SystemSetting(key="ip_whitelist", value="10.0.0.0/8, 192.168.1.0/24"),
                models.SystemSetting(key="debug_mode", value="false"),
                models.SystemSetting(key="email_notifications", value="true"),
                models.SystemSetting(key="slack_notifications", value="false"),
                models.SystemSetting(key="desktop_notifications", value="true")
            ]

            db.add_all(default_settings)
            db.commit()

        # 2. Seed initial users
        users_count = db.query(models.User).count()
        if users_count == 0:
            mock_users = [
                models.User(
                    name="John Miller",
                    email="john.miller@quantumshield.io",
                    password_hash=auth.hash_password("password123"),
                    role="Analyst",
                    status="Active",
                    risk_score=96,
                    last_login=datetime.utcnow() - timedelta(hours=2)
                ),
                models.User(
                    name="Priya Nair",
                    email="priya.nair@quantumshield.io",
                    password_hash=auth.hash_password("password123"),
                    role="Analyst",
                    status="Active",
                    risk_score=78,
                    last_login=datetime.utcnow() - timedelta(minutes=15)
                ),
                models.User(
                    name="Arjun Rao",
                    email="arjun.rao@quantumshield.io",
                    password_hash=auth.hash_password("password123"),
                    role="Auditor",
                    status="Active",
                    risk_score=62,
                    last_login=datetime.utcnow() - timedelta(days=1)
                ),
                models.User(
                    name="Sarah Lee",
                    email="sarah.lee@quantumshield.io",
                    password_hash=auth.hash_password("password123"),
                    role="Analyst",
                    status="Suspended",
                    risk_score=45,
                    last_login=datetime.utcnow() - timedelta(days=3)
                )
            ]
            db.add_all(mock_users)
            db.commit()

        # Re-fetch users for foreign keys
        john = db.query(models.User).filter(models.User.name == "John Miller").first()
        priya = db.query(models.User).filter(models.User.name == "Priya Nair").first()
        arjun = db.query(models.User).filter(models.User.name == "Arjun Rao").first()
        sarah = db.query(models.User).filter(models.User.name == "Sarah Lee").first()

        # 3. Seed initial threats
        threats_count = db.query(models.Threat).count()
        if threats_count == 0:
            mock_threats = [
                models.Threat(
                    user_id=john.id if john else None,
                    user_name="John Miller",
                    department="Finance",
                    role="Senior Analyst",
                    risk_score=96,
                    confidence=98,
                    anomaly_details="Accessed 3,000 sensitive ledger records in 4 mins at 2:14 AM; USB transfer initiated.",
                    behavior_deviation=86,
                    status="Active",
                    created_at=datetime.utcnow() - timedelta(hours=1.5)
                ),
                models.Threat(
                    user_id=priya.id if priya else None,
                    user_name="Priya Nair",
                    department="Engineering",
                    role="Staff Engineer",
                    risk_score=78,
                    confidence=85,
                    anomaly_details="Unusual GitHub repo cloning spike (12 repositories cloned within 30 seconds).",
                    behavior_deviation=72,
                    status="Investigating",
                    created_at=datetime.utcnow() - timedelta(minutes=45)
                ),
                models.Threat(
                    user_id=arjun.id if arjun else None,
                    user_name="Arjun Rao",
                    department="IT Ops",
                    role="System Administrator",
                    risk_score=62,
                    confidence=91,
                    anomaly_details="Privilege escalation via sudo from unwhitelisted external IP address.",
                    behavior_deviation=54,
                    status="Active",
                    created_at=datetime.utcnow() - timedelta(hours=3)
                ),
                models.Threat(
                    user_id=sarah.id if sarah else None,
                    user_name="Sarah Lee",
                    department="HR",
                    role="Recruiter",
                    risk_score=45,
                    confidence=60,
                    anomaly_details="Five consecutive failed login attempts followed by unrecognized device login.",
                    behavior_deviation=40,
                    status="Dismissed",
                    created_at=datetime.utcnow() - timedelta(days=2)
                )
            ]
            db.add_all(mock_threats)
            db.commit()

        # 4. Seed initial audit logs
        logs_count = db.query(models.AuditLog).count()
        if logs_count == 0:
            mock_logs = [
                models.AuditLog(
                    username="system",
                    action="Database Initialized",
                    severity="INFO",
                    details="QuantumShield security dashboard schema successfully created and deployed."
                ),
                models.AuditLog(
                    username="john.miller@quantumshield.io",
                    action="User Login",
                    severity="INFO",
                    details="Successful login from IP 198.51.100.42 (Location: Chicago, US)"
                ),
                models.AuditLog(
                    username="system",
                    action="Threat Detected",
                    severity="CRITICAL",
                    details="AI Anomaly engine flagged John Miller for high file download rate."
                ),
                models.AuditLog(
                    username="system",
                    action="Threat Detected",
                    severity="WARNING",
                    details="USB Inserted event triggered for host: WIN-FIN-DEV-09."
                ),
                models.AuditLog(
                    username="priya.nair@quantumshield.io",
                    action="User Login",
                    severity="INFO",
                    details="Successful login from IP 203.0.113.11 (Location: Bangalore, IN)"
                ),
                models.AuditLog(
                    username="arjun.rao@quantumshield.io",
                    action="User Login",
                    severity="INFO",
                    details="Successful login from IP 192.168.1.105 (Location: Local VPN)"
                )
            ]
            db.add_all(mock_logs)
            db.commit()
            
    except Exception as e:
        print(f"Error seeding database: {e}")
        db.rollback()
    finally:
        db.close()

seed_database()

app = FastAPI(title="QuantumShield API")

origins = os.getenv("CORS_ORIGINS", "http://localhost:5173").split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_routes.router)
app.include_router(dashboard_routes.router)
app.include_router(user_routes.router)
app.include_router(threat_routes.router)
app.include_router(audit_routes.router)
app.include_router(settings_routes.router)


@app.get("/api/health")
def health():
    return {"status": "ok"}

