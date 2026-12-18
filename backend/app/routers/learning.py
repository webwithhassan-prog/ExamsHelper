from datetime import date, datetime, timezone
from typing import Literal
from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import LearningPlan, QuestionReview, MCQQuestion, Subject, StudyUnit, StudentProgress
from app.security import get_current_student
from app.services.entitlements import accessible_mcqs
from app.services.learning_planner import plan_summary
from app.routers.mcq import _new_attempt

router = APIRouter(prefix="/learning", tags=["Personal study plan"])


@router.get('/progress-report')
def progress_report(user=Depends(get_current_student), db: Session = Depends(get_db)):
    completed = db.query(StudentProgress.unit_id).join(StudyUnit, StudyUnit.id == StudentProgress.unit_id).join(
        Subject, Subject.id == StudyUnit.subject_id).filter(StudentProgress.user_id == user.id,
        StudyUnit.publication_status == 'published', Subject.publication_status == 'published').distinct().count()
    from sqlalchemy import select
    questions = accessible_mcqs(db.query(MCQQuestion.id), db, user).subquery()
    reviewed = db.query(QuestionReview).filter(QuestionReview.user_id == user.id,
        QuestionReview.question_id.in_(select(questions.c.id))).all()
    return {'student_name': user.full_name, 'generated_at': datetime.now(timezone.utc).isoformat(),
        'lessons_marked_complete': completed, 'questions_practised': len(reviewed),
        'questions_last_correct': sum(bool(q.last_correct) for q in reviewed), 'certificate_issued': False,
        'notice': 'Personal study activity only. Lesson completion is student-marked. Practice results are server-graded. This is not a certificate, qualification, or proof of syllabus mastery.'}


@router.get('/exam-readiness')
def exam_readiness(user=Depends(get_current_student), db: Session = Depends(get_db)):
    from app.services.exam_readiness import mdcat_readiness
    return mdcat_readiness(db, user)


class PlanRequest(BaseModel):
    subject_id: int
    exam_date: date
    daily_minutes: int = Field(30, ge=20, le=240)


class PracticeRequest(BaseModel):
    subject_id: int
    mode: Literal['diagnostic', 'due', 'weak', 'followup'] = 'diagnostic'
    source_question_id: int | None = None
    limit: int = Field(10, ge=1, le=30)


@router.get('/plans')
def plans(user=Depends(get_current_student), db: Session = Depends(get_db)):
    rows = db.query(LearningPlan, Subject).join(Subject, Subject.id == LearningPlan.subject_id).filter(LearningPlan.user_id == user.id).all()
    return [{**plan_summary(db, user, plan), 'subject_name': subject.name} for plan, subject in rows]


@router.put('/plans')
def save_plan(payload: PlanRequest, user=Depends(get_current_student), db: Session = Depends(get_db)):
    if not date.today() <= payload.exam_date <= date(date.today().year + 3, 12, 31):
        raise HTTPException(422, 'Choose an exam date from today to three years ahead.')
    subject = db.query(Subject).filter_by(id=payload.subject_id).first()
    if not subject:
        raise HTTPException(404, 'Published subject not found.')
    if subject.canonical_key == 'elective':
        raise HTTPException(422, 'Your college must first identify this elective subject.')
    plan = db.query(LearningPlan).filter_by(user_id=user.id, subject_id=subject.id).first()
    if not plan:
        plan = LearningPlan(user_id=user.id, subject_id=subject.id)
        db.add(plan)
    plan.exam_date = payload.exam_date.isoformat()
    plan.daily_minutes = payload.daily_minutes
    db.commit()
    return {**plan_summary(db, user, plan), 'subject_name': subject.name}


@router.get('/daily-plan')
def daily_plan(minutes: int = Query(60, ge=20, le=480), user=Depends(get_current_student), db: Session = Depends(get_db)):
    from app.services.daily_budget import allocate_day
    return allocate_day(plans(user, db), minutes)


@router.delete('/plans/{subject_id}')
def remove_plan(subject_id: int, user=Depends(get_current_student), db: Session = Depends(get_db)):
    db.query(LearningPlan).filter_by(user_id=user.id, subject_id=subject_id).delete()
    db.commit()
    return {'removed': True}


@router.post('/practice')
def practice(payload: PracticeRequest, user=Depends(get_current_student), db: Session = Depends(get_db)):
    if not db.query(Subject).filter_by(id=payload.subject_id).first():
        raise HTTPException(404, 'Published subject not found.')
    query = accessible_mcqs(db.query(MCQQuestion), db, user).filter(MCQQuestion.subject_id == payload.subject_id)
    reviews = {r.question_id: r for r in db.query(QuestionReview).filter_by(user_id=user.id).all()}
    candidates = query.order_by(MCQQuestion.unit_id, MCQQuestion.id).all()
    if payload.mode == 'followup':
        source = next((q for q in candidates if q.id == payload.source_question_id), None)
        if not source:
            raise HTTPException(404, 'The original question is unavailable for this account and course.')
        candidates = [q for q in candidates if q.unit_id == source.unit_id and q.id != source.id]
        candidates.sort(key=lambda q: (q.id in reviews, q.id))
    elif payload.mode == 'due':
        now = datetime.now(timezone.utc).replace(tzinfo=None)
        candidates = [q for q in candidates if q.id in reviews and reviews[q.id].due_at <= now]
        candidates.sort(key=lambda q: reviews[q.id].due_at)
    elif payload.mode == 'weak':
        candidates = [q for q in candidates if q.id in reviews and not reviews[q.id].last_correct]
        candidates.sort(key=lambda q: reviews[q.id].last_reviewed_at)
    else:
        # Round-robin across lessons, with unseen questions first within each lesson.
        buckets = {}
        for q in candidates:
            buckets.setdefault(q.unit_id, []).append(q)
        for bucket in buckets.values():
            bucket.sort(key=lambda q: (q.id in reviews, reviews[q.id].last_reviewed_at if q.id in reviews else datetime.min, q.id))
        candidates = [bucket[i] for i in range(max(map(len, buckets.values()), default=0)) for bucket in buckets.values() if i < len(bucket)]
    questions = candidates[:payload.limit]
    if not questions:
        return {'attempt_id': None, 'questions': [], 'message': 'No available questions match this review mode.'}
    attempt = _new_attempt(db, user, questions)
    return {'attempt_id': attempt.id, 'questions': [dict(id=q.id, stem=q.stem,
        option_a=q.option_a, option_b=q.option_b, option_c=q.option_c, option_d=q.option_d) for q in questions],
        'message': 'Original practice sample; not a prediction of exam performance.'}
