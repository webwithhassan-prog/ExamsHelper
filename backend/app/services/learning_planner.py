"""Review dates come only from server-graded, issued attempts."""
from datetime import datetime, timedelta, date, timezone
from sqlalchemy import or_
from app.models import QuestionReview, MCQQuestion, StudyUnit, StudentProgress
from app.services.entitlements import accessible_mcqs, subject_scope_condition


def record_review(db, user_id, question_id, correct, now=None):
    now = now or datetime.now(timezone.utc).replace(tzinfo=None)
    row = db.query(QuestionReview).filter_by(user_id=user_id, question_id=question_id).with_for_update().first()
    if row is None:
        row = QuestionReview(user_id=user_id, question_id=question_id, consecutive_correct=0,
                             attempts=0, correct_count=0)
        db.add(row)
    # Repeating a question in the same day cannot push its due date further away.
    same_day = row.last_reviewed_at and row.last_reviewed_at.date() == now.date()
    row.attempts += 1
    row.correct_count += int(correct)
    if not correct:
        row.consecutive_correct = 0
        row.due_at = now + timedelta(days=1)
    elif not same_day:
        row.consecutive_correct += 1
        interval = (1, 3, 7, 14, 30)[min(row.consecutive_correct - 1, 4)]
        row.due_at = now + timedelta(days=interval)
    row.last_correct = correct
    row.last_reviewed_at = now
    db.flush()


def plan_summary(db, user, plan, today=None):
    today = today or date.today()
    units = db.query(StudyUnit).filter(StudyUnit.subject_id == plan.subject_id, StudyUnit.publication_status == 'published',
        or_(StudyUnit.is_free_preview.is_(True), StudyUnit.subject.has(subject_scope_condition(db, user)))).order_by(StudyUnit.unit_number).all()
    completed = {x[0] for x in db.query(StudentProgress.unit_id).filter_by(user_id=user.id).all()}
    remaining = [u for u in units if u.id not in completed]
    published_count = db.query(StudyUnit).filter_by(subject_id=plan.subject_id, publication_status='published').count()
    days = max(0, (date.fromisoformat(plan.exam_date) - today).days + 1)
    # Explicit budgeting assumption, not a claim about each lesson's actual duration.
    per_day = max(1, plan.daily_minutes // 20)
    capacity = days * per_day
    reviews = db.query(QuestionReview).join(MCQQuestion, MCQQuestion.id == QuestionReview.question_id).filter(
        QuestionReview.user_id == user.id, MCQQuestion.subject_id == plan.subject_id).all()
    allowed = {q.id for q in accessible_mcqs(db.query(MCQQuestion), db, user).filter_by(subject_id=plan.subject_id).all()}
    reviews = [r for r in reviews if r.question_id in allowed]
    due = [r for r in reviews if r.due_at <= datetime.now(timezone.utc).replace(tzinfo=None)]
    weak = [r for r in reviews if not r.last_correct]
    schedule = []
    for index, unit in enumerate(remaining):
        offset = index // per_day
        schedule.append(dict(unit_id=unit.id, title=unit.title,
            date=(today + timedelta(days=offset)).isoformat(), fits_before_exam=offset < days))
    return dict(subject_id=plan.subject_id, exam_date=plan.exam_date, daily_minutes=plan.daily_minutes,
        available_lessons=len(units), completed_lessons=len(units) - len(remaining),
        locked_lessons=max(0, published_count - len(units)),
        exam_passed=date.fromisoformat(plan.exam_date) < today,
        today_lessons=min(per_day, len(remaining)) if days else 0,
        days_remaining=days, remaining_lessons=len(remaining), due_questions=len(due), weak_questions=len(weak),
        overflow_lessons=max(0, len(remaining) - capacity), schedule=schedule,
        note="Budget: 20 minutes per available lesson including practice. Review time is additional. This plan does not include missing official syllabus topics.")
