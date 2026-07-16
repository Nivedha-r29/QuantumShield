from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from .. import models, schemas, auth
from ..database import get_db

router = APIRouter(prefix="/api/settings", tags=["settings"])

DEFAULT_SETTINGS = {
    "mfa_enabled": "true",
    "session_timeout": "30",
    "password_complexity": "High",
    "ip_whitelist": "10.0.0.0/8, 192.168.1.0/24",
    "debug_mode": "false",
    "email_notifications": "true",
    "slack_notifications": "false",
    "desktop_notifications": "true"
}


def get_setting_value(db: Session, key: str, default: str) -> str:
    setting = db.query(models.SystemSetting).filter(models.SystemSetting.key == key).first()
    if setting:
        return setting.value
    # Seed it
    db.add(models.SystemSetting(key=key, value=default))
    db.commit()
    return default


@router.get("", response_model=schemas.SettingsResponse)
def get_settings(db: Session = Depends(get_db), current_user: models.User = Depends(auth.get_current_user)):
    mfa_enabled = get_setting_value(db, "mfa_enabled", DEFAULT_SETTINGS["mfa_enabled"]) == "true"
    session_timeout = int(get_setting_value(db, "session_timeout", DEFAULT_SETTINGS["session_timeout"]))
    password_complexity = get_setting_value(db, "password_complexity", DEFAULT_SETTINGS["password_complexity"])
    ip_whitelist = get_setting_value(db, "ip_whitelist", DEFAULT_SETTINGS["ip_whitelist"])
    debug_mode = get_setting_value(db, "debug_mode", DEFAULT_SETTINGS["debug_mode"]) == "true"
    email_notifications = get_setting_value(db, "email_notifications", DEFAULT_SETTINGS["email_notifications"]) == "true"
    slack_notifications = get_setting_value(db, "slack_notifications", DEFAULT_SETTINGS["slack_notifications"]) == "true"
    desktop_notifications = get_setting_value(db, "desktop_notifications", DEFAULT_SETTINGS["desktop_notifications"]) == "true"

    return schemas.SettingsResponse(
        mfa_enabled=mfa_enabled,
        session_timeout=session_timeout,
        password_complexity=password_complexity,
        ip_whitelist=ip_whitelist,
        debug_mode=debug_mode,
        email_notifications=email_notifications,
        slack_notifications=slack_notifications,
        desktop_notifications=desktop_notifications
    )


@router.post("", response_model=schemas.SettingsResponse)
def update_settings(payload: schemas.SettingsUpdateRequest, db: Session = Depends(get_db), current_user: models.User = Depends(auth.get_current_user)):
    updates = []
    
    if payload.mfa_enabled is not None:
        val = "true" if payload.mfa_enabled else "false"
        db.merge(models.SystemSetting(key="mfa_enabled", value=val))
        updates.append(f"MFA = {val}")
        
    if payload.session_timeout is not None:
        val = str(payload.session_timeout)
        db.merge(models.SystemSetting(key="session_timeout", value=val))
        updates.append(f"Session Timeout = {val} mins")
        
    if payload.password_complexity is not None:
        db.merge(models.SystemSetting(key="password_complexity", value=payload.password_complexity))
        updates.append(f"Password Complexity = {payload.password_complexity}")
        
    if payload.ip_whitelist is not None:
        db.merge(models.SystemSetting(key="ip_whitelist", value=payload.ip_whitelist))
        updates.append(f"IP Whitelist = {payload.ip_whitelist}")
        
    if payload.debug_mode is not None:
        val = "true" if payload.debug_mode else "false"
        db.merge(models.SystemSetting(key="debug_mode", value=val))
        updates.append(f"Debug Mode = {val}")

    if payload.email_notifications is not None:
        val = "true" if payload.email_notifications else "false"
        db.merge(models.SystemSetting(key="email_notifications", value=val))
        updates.append(f"Email Alerts = {val}")

    if payload.slack_notifications is not None:
        val = "true" if payload.slack_notifications else "false"
        db.merge(models.SystemSetting(key="slack_notifications", value=val))
        updates.append(f"Slack Alerts = {val}")

    if payload.desktop_notifications is not None:
        val = "true" if payload.desktop_notifications else "false"
        db.merge(models.SystemSetting(key="desktop_notifications", value=val))
        updates.append(f"Desktop Alerts = {val}")

    if updates:
        db.commit()
        
        # Log action
        log = models.AuditLog(
            username=current_user.email,
            action="System Settings Updated",
            severity="WARNING",
            details=f"Modified security configurations: {', '.join(updates)}"
        )
        db.add(log)
        db.commit()

    return get_settings(db, current_user)

