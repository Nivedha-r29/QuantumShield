from datetime import datetime
from typing import List, Optional, Dict
from pydantic import BaseModel, EmailStr, field_validator


class SignUpRequest(BaseModel):
    name: str
    email: EmailStr
    password: str
    confirm_password: str

    @field_validator("name")
    @classmethod
    def name_not_blank(cls, v):
        if not v.strip():
            raise ValueError("Full name is required")
        return v.strip()

    @field_validator("password")
    @classmethod
    def password_min_length(cls, v):
        if len(v) < 8:
            raise ValueError("Password must be at least 8 characters")
        return v

    @field_validator("confirm_password")
    @classmethod
    def passwords_match(cls, v, info):
        if "password" in info.data and v != info.data["password"]:
            raise ValueError("Passwords do not match")
        return v


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class UserOut(BaseModel):
    id: int
    name: str
    email: EmailStr
    role: str
    status: str
    risk_score: int
    last_login: Optional[datetime] = None
    created_at: datetime

    class Config:
        from_attributes = True


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


# Users CRUD schemas
class UserCreateRequest(BaseModel):
    name: str
    email: EmailStr
    password: str
    role: str = "Analyst"


class UserUpdateRequest(BaseModel):
    role: Optional[str] = None
    status: Optional[str] = None
    risk_score: Optional[int] = None


# Threat schemas
class ThreatOut(BaseModel):
    id: int
    user_id: Optional[int] = None
    user_name: str
    department: str
    role: str
    risk_score: int
    confidence: int
    anomaly_details: str
    behavior_deviation: int
    status: str
    created_at: datetime

    class Config:
        from_attributes = True


class ThreatStatusUpdate(BaseModel):
    status: str


# Audit Log schemas
class AuditLogOut(BaseModel):
    id: int
    timestamp: datetime
    username: str
    action: str
    severity: str
    details: Optional[str] = None

    class Config:
        from_attributes = True


# System Settings schemas
class SettingsResponse(BaseModel):
    mfa_enabled: bool
    session_timeout: int
    password_complexity: str
    ip_whitelist: str
    debug_mode: bool
    email_notifications: bool
    slack_notifications: bool
    desktop_notifications: bool


class SettingsUpdateRequest(BaseModel):
    mfa_enabled: Optional[bool] = None
    session_timeout: Optional[int] = None
    password_complexity: Optional[str] = None
    ip_whitelist: Optional[str] = None
    debug_mode: Optional[bool] = None
    email_notifications: Optional[bool] = None
    slack_notifications: Optional[bool] = None
    desktop_notifications: Optional[bool] = None



# Dashboard Stats & Charts schemas
class DashboardStatsResponse(BaseModel):
    threat_score: int
    threat_score_change: int
    active_users: int
    insider_threats_count: int
    risk_level: str


class ChartMonthData(BaseModel):
    month: str
    risk: int


class ChartCategoryData(BaseModel):
    name: str
    value: int
    color: str


class ChartDistributionData(BaseModel):
    name: str
    value: int
    color: str


class DashboardChartsResponse(BaseModel):
    risk_trend: List[ChartMonthData]
    attack_categories: List[ChartCategoryData]
    risk_distribution: List[ChartDistributionData]

