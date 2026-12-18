import json
from typing import Literal
from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field, HttpUrl, ConfigDict
from sqlalchemy.orm import Session
from app.database import get_db
from app.security import get_current_admin
from app.models import Subject, StudyUnit, MCQQuestion, OutcomeManifest, AcademicReview
from app.services.academic_coverage import academic_coverage, content_digest

router = APIRouter(prefix='/admin/academic', tags=['Academic review'])


class OutcomeInput(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)
    code: str = Field(min_length=1, max_length=100)
    description: str = Field(min_length=10, max_length=3000)
    source_url: HttpUrl
    source_locator: str = Field(min_length=3, max_length=300)
    unit_ids: list[int] = Field(default_factory=list, max_length=100)
    question_ids: list[int] = Field(default_factory=list, max_length=200)


class ManifestInput(BaseModel):
    expected_revision: int = Field(ge=0)
    scope: Literal['sample', 'full_transcription']
    outcomes: list[OutcomeInput] = Field(min_length=1, max_length=1000)


class ReviewInput(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)
    content_digest: str = Field(pattern=r'^[a-f0-9]{64}$')
    reviewer_name: str = Field(min_length=3, max_length=150)
    qualification: str = Field(min_length=10, max_length=300)
    evidence: str = Field(min_length=30, max_length=5000)
    decision: Literal['approved', 'changes_requested']


def subject_or_404(db, subject_id):
    subject = db.query(Subject).filter_by(id=subject_id).first()
    if not subject:
        raise HTTPException(404, 'Published subject not found.')
    return subject


@router.get('/queue')
def review_queue(admin=Depends(get_current_admin), db: Session = Depends(get_db)):
    result = []
    for subject in db.query(Subject).filter_by(publication_status='published').order_by(Subject.curriculum_id, Subject.level_number, Subject.code):
        coverage = academic_coverage(db, subject)
        result.append(dict(subject_id=subject.id, name=subject.name, code=subject.code, curriculum_id=subject.curriculum_id,
            scope=coverage['scope'], review_status=coverage['review_status'],
            listed_outcomes=coverage['listed_outcomes'], mapped_outcomes=coverage['mapped_outcomes'],
            selection_required=subject.canonical_key == 'elective'))
    return result


@router.get('/subjects/{subject_id}')
def review_subject(subject_id: int, admin=Depends(get_current_admin), db: Session = Depends(get_db)):
    subject = subject_or_404(db, subject_id)
    coverage = academic_coverage(db, subject)
    return {**coverage, 'content_digest': content_digest(db, subject_id), 'subject_name': subject.name,
        'units': [{'id': u.id, 'title': u.title} for u in db.query(StudyUnit).filter_by(subject_id=subject_id).all()],
        'questions': [{'id': q.id, 'unit_id': q.unit_id, 'stem': q.stem} for q in db.query(MCQQuestion).filter_by(subject_id=subject_id).all()]}


@router.put('/subjects/{subject_id}/outcomes')
def save_outcomes(subject_id: int, payload: ManifestInput, admin=Depends(get_current_admin), db: Session = Depends(get_db)):
    subject = subject_or_404(db, subject_id)
    if subject.canonical_key == 'elective':
        raise HTTPException(422, 'An unnamed elective cannot be mapped to an invented subject.')
    codes = [o.code for o in payload.outcomes]
    if len(codes) != len(set(codes)):
        raise HTTPException(422, 'Outcome codes must be unique within a course.')
    units = {x[0] for x in db.query(StudyUnit.id).filter_by(subject_id=subject_id).all()}
    questions = {x[0] for x in db.query(MCQQuestion.id).filter_by(subject_id=subject_id).all()}
    for outcome in payload.outcomes:
        if not set(outcome.unit_ids) <= units or not set(outcome.question_ids) <= questions:
            raise HTTPException(422, 'Mappings must reference published lessons/questions in this exact course.')
    encoded = json.dumps(payload.model_dump(mode='json', exclude={'expected_revision'}), ensure_ascii=False, sort_keys=True)
    manifest = db.get(OutcomeManifest, subject_id)
    if manifest is None:
        if payload.expected_revision != 0:
            raise HTTPException(409, 'Reload the current mapping before saving.')
        manifest = OutcomeManifest(subject_id=subject_id, payload_json=encoded, updated_by=admin.id, revision=1)
        db.add(manifest)
    else:
        changed = db.query(OutcomeManifest).filter_by(subject_id=subject_id, revision=payload.expected_revision).update(
            dict(payload_json=encoded, revision=payload.expected_revision + 1, updated_by=admin.id,
                 updated_at=datetime.now(timezone.utc)), synchronize_session=False)
        if not changed:
            raise HTTPException(409, 'Another editor changed the mapping. Reload before saving.')
    db.commit()
    db.expire_all()
    return academic_coverage(db, subject)


@router.post('/subjects/{subject_id}/reviews')
def record_academic_review(subject_id: int, payload: ReviewInput, admin=Depends(get_current_admin), db: Session = Depends(get_db)):
    subject = subject_or_404(db, subject_id)
    digest = content_digest(db, subject_id)
    if digest != payload.content_digest:
        raise HTTPException(409, 'Content has changed since review. Review the current material before recording a decision.')
    if payload.decision == 'approved':
        coverage = academic_coverage(db, subject)
        if not coverage['listed_outcomes'] or coverage['mapped_outcomes'] != coverage['listed_outcomes']:
            raise HTTPException(422, 'Map a lesson and assessment to every listed outcome before approving this scope.')
    db.add(AcademicReview(subject_id=subject_id, recorded_by=admin.id, **payload.model_dump()))
    db.commit()
    return academic_coverage(db, subject)
