import json
from datetime import datetime, timedelta, timezone
from typing import Optional, List
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.database import get_db
from app.models import (
    User, Payment, Enrollment, Subject, StudyUnit, MCQQuestion,
    ProgramTrack, AcademicCategory
)
from app.schemas import (
    PaymentResponse, PaymentVerifyRequest, BulkImportRequest, EnrollmentScopeResolveRequest
)
from app.security import get_current_admin
from app.services.entitlements import approve_payment, canonical_plan

router = APIRouter(prefix="/admin", tags=["Admin Command Center"])


@router.get("/enrollments/scope-review")
def scope_review(admin: User = Depends(get_current_admin), db: Session = Depends(get_db)):
    result = []
    for enrollment in db.query(Enrollment).filter(Enrollment.is_active.is_(True)).all():
        if canonical_plan(enrollment.track) != "BS_SEMESTER":
            continue
        if enrollment.scope_track_id in (6, 7) and enrollment.scope_level in range(1, 9):
            continue
        result.append(dict(id=enrollment.id, user_id=enrollment.user_id, payment_id=enrollment.payment_id,
            plan=enrollment.track, starts_at=enrollment.starts_at, expires_at=enrollment.expires_at))
    return result


@router.post("/enrollments/{enrollment_id}/resolve-scope")
def resolve_enrollment_scope(enrollment_id: int, req: EnrollmentScopeResolveRequest,
                             admin: User = Depends(get_current_admin), db: Session = Depends(get_db)):
    if len(req.evidence.strip()) < 10:
        raise HTTPException(422, "Describe the receipt or agreement that confirms the scope")
    enrollment = db.query(Enrollment).filter_by(id=enrollment_id).with_for_update().first()
    if not enrollment:
        raise HTTPException(404, "Enrollment not found")
    if canonical_plan(enrollment.track) != "BS_SEMESTER":
        raise HTTPException(422, "Only a legacy BS semester enrollment needs this reconciliation")
    if enrollment.scope_track_id is not None or enrollment.scope_level is not None:
        if (enrollment.scope_track_id, enrollment.scope_level) == (req.track_id, req.level):
            return {"id": enrollment.id, "status": "already_resolved"}
        raise HTTPException(409, "Recorded purchase scope cannot be changed through reconciliation")
    payment = db.get(Payment, enrollment.payment_id) if enrollment.payment_id else None
    if not payment or payment.status != "approved" or payment.user_id != enrollment.user_id:
        raise HTTPException(409, "An approved payment belonging to this enrollment is required")
    expected = {"BSN": 6, "BSCS": 7}.get(payment.track.upper())
    if expected and expected != req.track_id:
        raise HTTPException(422, "Program conflicts with the recorded purchase")
    if payment.scope_track_id not in (None, req.track_id) or payment.scope_level not in (None, req.level):
        raise HTTPException(409, "Scope conflicts with the recorded payment")
    changed = db.query(Enrollment).filter(Enrollment.id == enrollment_id,
        Enrollment.scope_track_id.is_(None), Enrollment.scope_level.is_(None)).update(
        {"scope_track_id": req.track_id, "scope_level": req.level}, synchronize_session=False)
    if not changed:
        db.rollback()
        raise HTTPException(409, "Another review already resolved this enrollment; reload before continuing")
    payment.scope_track_id, payment.scope_level = req.track_id, req.level
    payment.admin_notes = (payment.admin_notes or '') + f"\nScope reconciled by admin {admin.id} at {datetime.now(timezone.utc).isoformat()}: track {req.track_id}, semester {req.level}. Evidence: {req.evidence.strip()}"
    db.commit()
    return {"id": enrollment.id, "status": "resolved", "track_id": req.track_id, "level": req.level}


@router.get("/content-audit")
def get_content_audit(admin: User = Depends(get_current_admin), db: Session = Depends(get_db)):
    from app.services.content_quality import audit
    return audit(db)

@router.get("/stats")
def get_admin_dashboard_stats(
    admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    total_students = db.query(User).filter(User.role == "student").count()
    now = datetime.now(timezone.utc)
    active_subscriptions = db.query(Enrollment).filter(
        Enrollment.is_active == True,
        Enrollment.expires_at > now
    ).count()

    pending_payments_count = db.query(Payment).filter(Payment.status == "pending").count()
    total_revenue_query = db.query(func.sum(Payment.amount_pkr)).filter(Payment.status == "approved").scalar()
    total_revenue_pkr = int(total_revenue_query) if total_revenue_query else 0

    total_categories = db.query(AcademicCategory).count()
    total_tracks = db.query(ProgramTrack).count()
    total_subjects = db.query(Subject).count()
    total_units = db.query(StudyUnit).count()
    total_mcqs = db.query(MCQQuestion).count()

    return {
        "total_students": total_students,
        "active_subscriptions": active_subscriptions,
        "pending_payments_count": pending_payments_count,
        "total_revenue_pkr": total_revenue_pkr,
        "total_categories": total_categories,
        "total_tracks": total_tracks,
        "total_subjects": total_subjects,
        "total_units": total_units,
        "total_mcqs": total_mcqs
    }

@router.get("/payments", response_model=List[PaymentResponse])
def get_all_payments(
    status_filter: Optional[str] = Query(None),
    admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    query = db.query(Payment).order_by(Payment.submitted_at.desc())
    if status_filter:
        query = query.filter(Payment.status == status_filter)

    payments = query.all()
    results = []
    for p in payments:
        student = db.query(User).filter(User.id == p.user_id).first()
        results.append(PaymentResponse(
            id=p.id,
            user_id=p.user_id,
            user_name=student.full_name if student else "Unknown",
            user_phone=student.phone_number if student else "N/A",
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
        ))
    return results

@router.post("/payments/{payment_id}/verify", response_model=PaymentResponse)
def verify_payment(
    payment_id: int,
    req: PaymentVerifyRequest,
    admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    payment = approve_payment(db, payment_id, req)

    student = db.query(User).filter(User.id == payment.user_id).first()
    return PaymentResponse(
        id=payment.id,
        user_id=payment.user_id,
        user_name=student.full_name if student else "Unknown",
        user_phone=student.phone_number if student else "N/A",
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

@router.get("/students")
def get_students_list(
    admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    now = datetime.now(timezone.utc)
    students = db.query(User).filter(User.role == "student").order_by(User.id.desc()).all()
    results = []
    for s in students:
        active_enrollment = db.query(Enrollment).filter(
            Enrollment.user_id == s.id,
            Enrollment.is_active == True,
            Enrollment.expires_at > now
        ).first()

        results.append({
            "id": s.id,
            "full_name": s.full_name,
            "phone_number": s.phone_number,
            "track": s.track,
            "semester": s.semester,
            "device_switch_count": s.device_switch_count,
            "device_fingerprint": s.device_fingerprint,
            "is_active": s.is_active,
            "has_active_subscription": active_enrollment is not None,
            "subscription_plan": active_enrollment.track if active_enrollment else None,
            "subscription_expires_at": active_enrollment.expires_at if active_enrollment else None,
            "created_at": s.created_at
        })
    return results

@router.post("/students/{student_id}/reset-device")
def reset_student_device_lock(
    student_id: int,
    admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    student = db.query(User).filter(User.id == student_id).first()
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")

    student.device_switch_count = 0
    student.device_fingerprint = None
    student.active_session_token = None
    db.commit()

    return {"message": f"Device hardware lock reset for {student.full_name} ({student.phone_number})."}

# ----------------- BULK JSON/MARKDOWN IMPORTER -----------------
@router.post("/bulk-import")
def bulk_import_curriculum(
    req: BulkImportRequest,
    admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    imported_subjects = 0
    imported_units = 0
    imported_mcqs = 0

    for sub_data in req.subjects:
        # Check if subject code already exists
        existing_sub = db.query(Subject).filter(
            Subject.track_id == sub_data.track_id,
            Subject.code == sub_data.code
        ).first()

        if existing_sub:
            sub = existing_sub
        else:
            sub = Subject(
                track_id=sub_data.track_id,
                level_number=sub_data.level_number,
                code=sub_data.code,
                name=sub_data.name,
                credit_hours=sub_data.credit_hours,
                total_units=sub_data.total_units,
                is_high_demand=sub_data.is_high_demand,
                description=sub_data.description,
                icon=sub_data.icon
            )
            db.add(sub)
            db.flush()
            imported_subjects += 1

        # Import Units
        for u_data in sub_data.units:
            fc_json = json.dumps([fc.dict() for fc in u_data.flashcards]) if u_data.flashcards else "[]"
            unit = StudyUnit(
                subject_id=sub.id,
                unit_number=u_data.unit_number,
                title=u_data.title,
                estimated_read_time=u_data.estimated_read_time,
                exam_frequency_tag=u_data.exam_frequency_tag,
                is_high_yield=u_data.is_high_yield,
                is_free_preview=u_data.is_free_preview,
                notes_markdown=u_data.notes_markdown,
                past_papers_markdown=u_data.past_papers_markdown,
                cheat_sheet_markdown=u_data.cheat_sheet_markdown,
                viva_flashcards_json=fc_json
            )
            db.add(unit)
            imported_units += 1

        # Import MCQs
        for m_data in sub_data.mcqs:
            mcq = MCQQuestion(
                subject_id=sub.id,
                unit_id=None,
                stem=m_data.stem,
                option_a=m_data.option_a,
                option_b=m_data.option_b,
                option_c=m_data.option_c,
                option_d=m_data.option_d,
                correct_option=m_data.correct_option.upper(),
                explanation=m_data.explanation,
                past_paper_ref=m_data.past_paper_ref,
                difficulty=m_data.difficulty,
                is_high_yield=m_data.is_high_yield
            )
            db.add(mcq)
            imported_mcqs += 1

    db.commit()
    # Invalidate catalog & unit cache on content import
    from app.utils.cache import ttl_cache
    ttl_cache.invalidate_all()

    return {
        "message": "Imported as unpublished drafts. Source, subject relevance and answer keys must be reviewed before publication.",
        "imported_subjects": imported_subjects,
        "imported_units": imported_units,
        "imported_mcqs": imported_mcqs
    }
