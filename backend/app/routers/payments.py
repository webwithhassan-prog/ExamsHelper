from datetime import datetime, timezone
from typing import List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError
from app.services.entitlements import validate_purchase, active_enrollments, canonical_plan
from app.config import settings
from app.database import get_db
from app.models import Payment, User, Enrollment
from app.schemas import PaymentSubmitRequest, PaymentResponse
from app.security import get_current_student

router = APIRouter(prefix="/payments", tags=["Pakistani Wallet Checkout"])


def configured_methods():
    return {
        "JazzCash": bool(settings.JAZZCASH_TITLE and settings.JAZZCASH_NUMBER),
        "Easypaisa": bool(settings.EASYPAISA_TITLE and settings.EASYPAISA_NUMBER),
        "Raast": bool(settings.RAAST_TITLE and (settings.RAAST_ID or settings.RAAST_IBAN)),
    }

@router.get("/methods")
def get_payment_methods():
    return {
        "enabled_methods": [name for name, enabled in configured_methods().items() if enabled],
        "pricing": {
            "MATRIC_FSC": {
                "id": "MATRIC_FSC",
                "pkr": 499,
                "original": 1000,
                "label": "Matric & FSc Board Pass",
                "duration": "1 Academic Year",
                "features": ["Available board revision packs", "Board-specific source links", "Worked examples and original practice"]
            },
            "BS_SEMESTER": {
                "id": "BS_SEMESTER",
                "pkr": 799,
                "original": 1999,
                "label": "BS Semester Pass (BSN or BS CS)",
                "duration": "180 Days Access",
                "features": ["Every published unit in one selected semester", "Printable practice papers with an answer key", "Create class rooms for your classmates"]
            },
            "ENTRY_TEST": {
                "id": "ENTRY_TEST",
                "pkr": 1299,
                "original": 3000,
                "label": "MDCAT / ECAT / NET Entry Pass",
                "duration": "Admission Season Pass",
                "features": ["Published practice questions with explanations", "Practice simulator; scoring depends on the selected exam", "Check the official exam syllabus and published coverage"]
            },
            "PRO_ALL_ACCESS": {
                "id": "PRO_ALL_ACCESS",
                "pkr": 2499,
                "original": 6000,
                "label": "All-Access Pro Pass",
                "duration": "365 Days Full Access",
                "features": ["Every published unit in all programmes", "Printable practice papers with an answer key", "Create class rooms for your classmates"]
            }
        },
        "merchants": [
            {
                "id": "jazzcash",
                "name": "JazzCash",
                "title": settings.JAZZCASH_TITLE,
                "account_number": settings.JAZZCASH_NUMBER,
                "badge": "Receipt reference",
                "instructions": "Transfer exact amount via JazzCash App or *786# to the mobile number above. Copy the 11-digit TID from SMS."
            },
            {
                "id": "easypaisa",
                "name": "Easypaisa",
                "title": settings.EASYPAISA_TITLE,
                "account_number": settings.EASYPAISA_NUMBER,
                "badge": "Receipt reference",
                "instructions": "Transfer via Easypaisa App. Copy the TRX ID from the payment receipt screen."
            },
            {
                "id": "raast",
                "name": "Raast (State Bank of Pakistan)",
                "title": settings.RAAST_TITLE,
                "raast_id": settings.RAAST_ID,
                "iban": settings.RAAST_IBAN,
                "badge": "0% Transfer Fee via Any Bank App",
                "instructions": "Open HBL, Meezan, Bank Alfalah, Nayapay, or SadaPay app. Transfer to Raast ID or IBAN above."
            }
        ],
        "support_whatsapp": settings.SUPPORT_WHATSAPP
    }

@router.post("/submit-tid", response_model=PaymentResponse)
def submit_payment_tid(
    req: PaymentSubmitRequest,
    user: User = Depends(get_current_student),
    db: Session = Depends(get_db)
):
    plan = validate_purchase(req.track, req.amount_pkr, req.scope_track_id, req.scope_level)
    if req.payment_method not in ("JazzCash", "Easypaisa", "Raast"):
        raise HTTPException(422, "Unsupported payment method.")
    if not configured_methods()[req.payment_method]:
        raise HTTPException(503, "This payment channel has not been configured. No transfer is required.")
    clean_mobile = req.sender_mobile.strip().replace(" ", "").replace("-", "")
    if not clean_mobile.isdigit() or not 10 <= len(clean_mobile) <= 15:
        raise HTTPException(422, "Enter a valid sender mobile number.")
    clean_tid = req.transaction_tid.strip().upper()
    if not 6 <= len(clean_tid) <= 100 or not clean_tid.isalnum():
        raise HTTPException(
            status_code=400,
            detail="Transaction ID (TID) must be at least 6 characters long."
        )

    # Check if TID already submitted
    existing = db.query(Payment).filter(Payment.transaction_tid == clean_tid).first()
    if existing:
        raise HTTPException(
            status_code=400,
            detail="This Transaction ID (TID) has already been submitted. Please contact WhatsApp support."
        )

    payment = Payment(
        user_id=user.id,
        track=plan,
        scope_track_id=req.scope_track_id,
        scope_level=req.scope_level,
        amount_pkr=req.amount_pkr,
        payment_method=req.payment_method,
        sender_mobile=req.sender_mobile.strip(),
        transaction_tid=clean_tid,
        screenshot_url=req.screenshot_url,
        status="pending",
        submitted_at=datetime.now(timezone.utc)
    )
    db.add(payment)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(409, "This transaction ID has already been submitted.")
    db.refresh(payment)

    return PaymentResponse(
        id=payment.id,
        user_id=payment.user_id,
        user_name=user.full_name,
        user_phone=user.phone_number,
        track=payment.track,
        scope_track_id=payment.scope_track_id, scope_level=payment.scope_level,
        amount_pkr=payment.amount_pkr,
        payment_method=payment.payment_method,
        sender_mobile=payment.sender_mobile,
        transaction_tid=payment.transaction_tid,
        screenshot_url=payment.screenshot_url,
        status=payment.status,
        submitted_at=payment.submitted_at,
        verified_at=payment.verified_at,
        admin_notes=payment.admin_notes
    )

@router.get("/my-history", response_model=List[PaymentResponse])
def get_user_payment_history(
    user: User = Depends(get_current_student),
    db: Session = Depends(get_db)
):
    payments = db.query(Payment).filter(Payment.user_id == user.id).order_by(Payment.submitted_at.desc()).all()
    return [
        PaymentResponse(
            id=p.id,
            user_id=p.user_id,
            user_name=user.full_name,
            user_phone=user.phone_number,
            track=p.track,
            scope_track_id=p.scope_track_id, scope_level=p.scope_level,
            amount_pkr=p.amount_pkr,
            payment_method=p.payment_method,
            sender_mobile=p.sender_mobile,
            transaction_tid=p.transaction_tid,
            screenshot_url=p.screenshot_url,
            status=p.status,
            submitted_at=p.submitted_at,
            verified_at=p.verified_at,
            admin_notes=p.admin_notes
        )
        for p in payments
    ]

@router.get("/my-requests", response_model=List[PaymentResponse])
def get_user_payment_requests(
    user: User = Depends(get_current_student),
    db: Session = Depends(get_db)
):
    return get_user_payment_history(user=user, db=db)

@router.get("/my-status")
def get_user_payment_status(
    user: User = Depends(get_current_student),
    db: Session = Depends(get_db)
):
    now = datetime.now(timezone.utc)
    is_admin = user.role == "admin"

    enrollments = active_enrollments(db, user.id)
    active_enrollment = max(enrollments, key=lambda e: e.expires_at) if enrollments else None

    latest_payment = db.query(Payment).filter(
        Payment.user_id == user.id
    ).order_by(Payment.submitted_at.desc()).first()

    is_active = is_admin or (active_enrollment is not None)

    return {
        "is_active": is_active,
        "is_pro": is_admin or any(canonical_plan(e.track) == "PRO_ALL_ACCESS" for e in enrollments),
        "entitlements": [{"plan": e.track, "scope_track_id": e.scope_track_id, "scope_level": e.scope_level, "expires_at": e.expires_at.isoformat()} for e in enrollments],
        "status": "active" if is_active else ("pending" if latest_payment and latest_payment.status == "pending" else "inactive"),
        "role": user.role,
        "track": active_enrollment.track if active_enrollment else user.track,
        "expires_at": active_enrollment.expires_at.isoformat() if active_enrollment else None,
        "latest_payment_status": latest_payment.status if latest_payment else None,
        "latest_tid": latest_payment.transaction_tid if latest_payment else None
    }
