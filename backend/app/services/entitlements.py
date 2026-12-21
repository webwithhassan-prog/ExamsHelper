"""Purchase scopes are immutable snapshots, independent of the student's profile."""
from datetime import datetime, timedelta
from fastapi import HTTPException
from sqlalchemy import and_, or_, false
from app.models import Enrollment, Subject, StudyUnit, MCQQuestion, Payment, User

PLANS = {"MATRIC_FSC": (499, 365), "BS_SEMESTER": (799, 180),
         "ENTRY_TEST": (1299, 180), "PRO_ALL_ACCESS": (2499, 365)}
ALIASES = {"ALL": "PRO_ALL_ACCESS", "PRO": "PRO_ALL_ACCESS", "ENTRY": "ENTRY_TEST",
           "BSN": "BS_SEMESTER", "BSCS": "BS_SEMESTER"}


# The free offer: the first units of every finished course. Later units need a pass.
FREE_UNITS_PER_COURSE = 3
PASS_REQUIRED = "This feature needs an active pass. Units 1–3 of each finished course stay free."


def canonical_plan(plan):
    value = plan.strip().upper()
    return ALIASES.get(value, value)


def validate_purchase(plan, amount, track_id=None, level=None):
    canonical = canonical_plan(plan)
    if canonical not in PLANS:
        raise HTTPException(422, "Unknown purchase plan.")
    if amount != PLANS[canonical][0]:
        raise HTTPException(422, f"The price for {canonical} is PKR {PLANS[canonical][0]}.")
    if canonical == "BS_SEMESTER":
        expected_track = {"BSN": 6, "BSCS": 7}.get(plan.upper())
        if track_id not in (6, 7) or level not in range(1, 9):
            raise HTTPException(422, "Select BS Nursing or BS Computer Science and semester 1–8.")
        if expected_track and track_id != expected_track:
            raise HTTPException(422, "The selected program does not match the purchase plan.")
    elif track_id is not None or level is not None:
        raise HTTPException(422, "This plan covers its entire group; semester scope must be empty.")
    return canonical


def active_enrollments(db, user_id):
    now = datetime.utcnow()
    rows = db.query(Enrollment).filter(Enrollment.user_id == user_id,
        Enrollment.is_active.is_(True), Enrollment.starts_at <= now, Enrollment.expires_at > now).all()
    return [row for row in rows if canonical_plan(row.track) in PLANS and
            (canonical_plan(row.track) != "BS_SEMESTER" or
             (row.scope_track_id in (6, 7) and row.scope_level in range(1, 9)))]


def has_active_pass(db, user):
    return bool(user) and (user.role == "admin" or bool(active_enrollments(db, user.id)))


def require_pass(db, user):
    if not has_active_pass(db, user):
        raise HTTPException(403, PASS_REQUIRED)


def subject_scope_condition(db, user):
    if user and user.role == "admin":
        return True
    conditions = []
    for enrollment in active_enrollments(db, user.id) if user else []:
        plan = canonical_plan(enrollment.track)
        if plan == "PRO_ALL_ACCESS":
            return True
        if plan == "MATRIC_FSC":
            conditions.append(Subject.track_id.in_((1, 2, 3)))
        elif plan == "ENTRY_TEST":
            conditions.append(Subject.track.has(category_id=2))
        elif plan == "BS_SEMESTER":
            conditions.append(and_(Subject.track_id == enrollment.scope_track_id,
                                   Subject.level_number == enrollment.scope_level))
    return or_(*conditions) if conditions else false()


def require_unit_access(db, user, unit):
    if unit.is_free_preview or user.role == "admin":
        return
    if not db.query(Subject.id).filter(Subject.id == unit.subject_id,
                                     subject_scope_condition(db, user)).first():
        raise HTTPException(403, "SUBSCRIPTION_REQUIRED_FOR_THIS_PROGRAM_AND_SEMESTER")


def accessible_mcqs(query, db, user):
    return query.filter(or_(MCQQuestion.unit.has(StudyUnit.is_free_preview.is_(True)),
                            MCQQuestion.subject.has(subject_scope_condition(db, user))))


def approve_payment(db, payment_id, request):
    payment = db.query(Payment).filter(Payment.id == payment_id).first()
    if not payment:
        raise HTTPException(404, "Payment record not found")
    # Serialize renewals for a single customer on PostgreSQL. SQLite serializes the write below.
    db.query(User.id).filter(User.id == payment.user_id).with_for_update().first()
    if payment.status == request.status:
        return payment
    if payment.status != "pending":
        raise HTTPException(409, "This payment has already been reviewed; its decision is immutable.")
    track_id = payment.scope_track_id if payment.scope_track_id is not None else request.scope_track_id
    level = payment.scope_level if payment.scope_level is not None else request.scope_level
    plan = canonical_plan(payment.track)
    if request.status == "approved":
        plan = validate_purchase(payment.track, payment.amount_pkr, track_id, level)
    now = datetime.utcnow()
    changed = db.query(Payment).filter(Payment.id == payment.id, Payment.status == "pending").update({
        "status": request.status, "verified_at": now, "admin_notes": request.admin_notes,
        "scope_track_id": track_id, "scope_level": level}, synchronize_session=False)
    if not changed:
        db.rollback()
        db.expire_all()
        current = db.get(Payment, payment_id)
        if current.status == request.status:
            return current
        raise HTTPException(409, "Another administrator already reviewed this payment.")
    if request.status == "approved":
        prior = db.query(Enrollment).filter(Enrollment.user_id == payment.user_id,
            Enrollment.is_active.is_(True), Enrollment.expires_at > now,
            Enrollment.scope_track_id == track_id, Enrollment.scope_level == level).all()
        starts = max([now] + [e.expires_at for e in prior if canonical_plan(e.track) == plan])
        db.add(Enrollment(user_id=payment.user_id, track=plan, scope_track_id=track_id,
            scope_level=level, starts_at=starts, expires_at=starts + timedelta(days=PLANS[plan][1]),
            is_active=True, payment_id=payment.id))
    db.commit()
    db.refresh(payment)
    return payment
