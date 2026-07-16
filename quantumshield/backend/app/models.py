from sqlalchemy import Column, Integer, String, DateTime, Float
from sqlalchemy.sql import func
from .database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    email = Column(String, unique=True, index=True, nullable=False)
    password_hash = Column(String, nullable=False)
    role = Column(String, nullable=False, default="Analyst") # Admin, Analyst, Auditor
    status = Column(String, nullable=False, default="Active") # Active, Suspended, Isolated
    risk_score = Column(Integer, nullable=False, default=0) # 0 to 100
    last_login = Column(DateTime(timezone=True), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())


class Threat(Base):
    __tablename__ = "threats"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, nullable=True)
    user_name = Column(String, nullable=False)
    department = Column(String, nullable=False)
    role = Column(String, nullable=False)
    risk_score = Column(Integer, nullable=False) # 0-100
    confidence = Column(Integer, nullable=False) # 0-100
    anomaly_details = Column(String, nullable=False)
    behavior_deviation = Column(Integer, nullable=False) # percentage
    status = Column(String, nullable=False, default="Active") # Active, Investigating, Dismissed, Isolated
    created_at = Column(DateTime(timezone=True), server_default=func.now())


class AuditLog(Base):
    __tablename__ = "audit_logs"

    id = Column(Integer, primary_key=True, index=True)
    timestamp = Column(DateTime(timezone=True), server_default=func.now())
    username = Column(String, nullable=False)
    action = Column(String, nullable=False)
    severity = Column(String, nullable=False) # INFO, WARNING, CRITICAL
    details = Column(String, nullable=True)


class SystemSetting(Base):
    __tablename__ = "system_settings"

    key = Column(String, primary_key=True, index=True)
    value = Column(String, nullable=False)

