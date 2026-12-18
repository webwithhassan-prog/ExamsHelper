"""Competitive totals use a verifiable event ledger; legacy totals remain untouched."""
from datetime import datetime, timedelta
from sqlalchemy import func
from sqlalchemy.exc import IntegrityError
from app.models import VerifiedXPEvent


def verified_xp(db, user_id):
    return int(db.query(func.coalesce(func.sum(VerifiedXPEvent.amount), 0)).filter(
        VerifiedXPEvent.user_id == user_id).scalar())


def award_correct_answer(db, user_id, question_id):
    key = f"correct-answer:{user_id}:{question_id}"
    if db.query(VerifiedXPEvent.id).filter(VerifiedXPEvent.event_key == key).first():
        return 0
    try:
        with db.begin_nested():
            db.add(VerifiedXPEvent(user_id=user_id, event_key=key, amount=20))
            db.flush()
    except IntegrityError:
        return 0
    return 20


def activity_streak(db, user_id):
    dates = {row.created_at.date() for row in db.query(VerifiedXPEvent).filter(
        VerifiedXPEvent.user_id == user_id).all()}
    day = datetime.utcnow().date()
    if day not in dates:
        day -= timedelta(days=1)
    count = 0
    while day in dates:
        count += 1
        day -= timedelta(days=1)
    return count
