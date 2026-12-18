import os
import uuid
from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import User, Enrollment
from app.services.entitlements import active_enrollments
from app.schemas import (
    UserRegisterRequest, UserLoginRequest, TokenResponse, UserProfileResponse
)
from app.security import (
    get_password_hash, verify_password, create_access_token, get_current_user
)

router = APIRouter(prefix="/auth", tags=["Authentication & Anti-Piracy"])

@router.post("/register", response_model=TokenResponse)
def register_user(req: UserRegisterRequest, db: Session = Depends(get_db)):
    clean_phone = req.phone_number.strip().replace("-", "").replace(" ", "")
    existing_user = db.query(User).filter(User.phone_number == clean_phone).first()
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="A student account with this mobile number already exists. Please log in."
        )

    # Generate initial single-device session token
    session_token = str(uuid.uuid4())
    
    new_user = User(
        phone_number=clean_phone,
        full_name=req.full_name.strip(),
        hashed_password=get_password_hash(req.password),
        track=req.track.upper() if req.track.upper() in ["BSN", "BSCS"] else "BSN",
        semester=req.semester,
        role="student",
        active_session_token=session_token,
        device_fingerprint=req.device_fingerprint,
        device_switch_count=0,
        is_active=True
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    # Create access token with embedded session_token
    token_data = {
        "sub": new_user.phone_number,
        "user_id": new_user.id,
        "role": new_user.role,
        "track": new_user.track,
        "session_token": session_token
    }
    jwt_token = create_access_token(token_data)

    return TokenResponse(
        access_token=jwt_token,
        token_type="bearer",
        user_id=new_user.id,
        full_name=new_user.full_name,
        phone_number=new_user.phone_number,
        track=new_user.track,
        semester=new_user.semester,
        role=new_user.role,
        active_session_token=session_token
    )

@router.post("/login", response_model=TokenResponse)
def login_user(req: UserLoginRequest, db: Session = Depends(get_db)):
    clean_phone = req.phone_number.strip().replace("-", "").replace(" ", "")
    user = db.query(User).filter(User.phone_number == clean_phone).first()

    admin_env_phone = os.getenv("ADMIN_PHONE", "").strip().replace("-", "").replace(" ", "")
    admin_env_pass = os.getenv("ADMIN_PASSWORD", "")

    demo_passwords = {"03000000000": "admin123", "03011112233": "student123",
                      "03022223344": "student123", "03033334455": "student123"}
    if (os.getenv("ALLOW_DEMO_LOGIN") != "true" or os.getenv("ENVIRONMENT") == "production") and demo_passwords.get(clean_phone) == req.password:
        raise HTTPException(401, "Default demo credentials are disabled. Configure private administrator credentials.")

    if admin_env_phone and admin_env_pass and clean_phone == admin_env_phone and req.password == admin_env_pass:
        # Auto-provision or update Admin credentials from environment
        if not user:
            user = User(
                phone_number=admin_env_phone,
                full_name="PrepVault Administrator",
                hashed_password=get_password_hash(admin_env_pass),
                track="ALL",
                semester=1,
                role="admin",
                is_active=True,
                active_session_token=str(uuid.uuid4())
            )
            db.add(user)
            db.commit()
            db.refresh(user)
        else:
            user.role = "admin"
            user.hashed_password = get_password_hash(admin_env_pass)
            db.commit()
            db.refresh(user)
    elif not user or not verify_password(req.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid mobile number or password. Please try again."
        )

    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Account is suspended. Please contact PrepVault Academic Support."
        )

    # ANTI-PIRACY SINGLE-DEVICE GUARD:
    # Check if incoming device fingerprint is different from the stored device
    if req.device_fingerprint and user.device_fingerprint and req.device_fingerprint != user.device_fingerprint:
        user.device_switch_count = (user.device_switch_count or 0) + 1
        user.device_fingerprint = req.device_fingerprint
    elif req.device_fingerprint and not user.device_fingerprint:
        user.device_fingerprint = req.device_fingerprint

    # Generate a fresh active session token - this immediately invalidates ANY other device!
    new_session_token = str(uuid.uuid4())
    user.active_session_token = new_session_token
    db.commit()
    db.refresh(user)

    # Create JWT embedding the new session token
    token_data = {
        "sub": user.phone_number,
        "user_id": user.id,
        "role": user.role,
        "track": user.track,
        "session_token": new_session_token
    }
    jwt_token = create_access_token(token_data)

    return TokenResponse(
        access_token=jwt_token,
        token_type="bearer",
        user_id=user.id,
        full_name=user.full_name,
        phone_number=user.phone_number,
        track=user.track,
        semester=user.semester,
        role=user.role,
        active_session_token=new_session_token
    )

from app.models import User, Enrollment, StudentProgress, BookmarkedItem, MistakeNotebookItem

@router.get("/me", response_model=UserProfileResponse)
def get_user_profile(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    # Check active enrollment
    now = datetime.now(timezone.utc)
    enrollments = active_enrollments(db, user.id)
    active_enrollment = max(enrollments, key=lambda e: e.expires_at) if enrollments else None

    has_sub = (user.role == "admin") or (active_enrollment is not None)
    expires_at = active_enrollment.expires_at if active_enrollment else None
    plan = active_enrollment.track if active_enrollment else None

    completed_count = db.query(StudentProgress).filter(StudentProgress.user_id == user.id).count()
    mistakes_count = db.query(MistakeNotebookItem).filter(MistakeNotebookItem.user_id == user.id).count()
    bookmarks_count = db.query(BookmarkedItem).filter(BookmarkedItem.user_id == user.id).count()

    return UserProfileResponse(
        id=user.id,
        phone_number=user.phone_number,
        full_name=user.full_name,
        track=user.track,
        semester=user.semester,
        role=user.role,
        device_switch_count=user.device_switch_count,
        device_fingerprint=user.device_fingerprint,
        is_active=user.is_active,
        created_at=user.created_at,
        has_active_subscription=has_sub,
        subscription_plan=plan,
        subscription_expires_at=expires_at,
        completed_units_count=completed_count,
        mistakes_count=mistakes_count,
        bookmarks_count=bookmarks_count
    )

@router.post("/logout")
def logout_user(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    user.active_session_token = None
    db.commit()
    return {"message": "Successfully logged out from device."}

