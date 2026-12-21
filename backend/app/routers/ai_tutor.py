from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import Optional, List
from app.database import get_db
from app.security import get_current_student
from app.models import User, StudyUnit, Subject
from app.services.ai_engine import ai_engine
from app.services.entitlements import require_unit_access, has_active_pass
from app.schemas import (
    AIExplainRequest,
    AIExplainResponse,
    AIMnemonicRequest,
    AIMnemonicResponse,
    AIVivaRequest,
    AIVivaResponse,
    AIGradeSeqRequest,
    AIGradeSeqResponse,
    HandoutConvertRequest,
    HandoutConvertResponse
)

router = APIRouter(prefix="/ai", tags=["AI Study & Viva Engine"])


@router.get('/status')
def tutor_status(user: User = Depends(get_current_student), db: Session = Depends(get_db)):
    allowed = has_active_pass(db, user)
    return {'generation_configured': ai_engine.configured() and allowed,
            'pass_required': ai_engine.configured() and not allowed,
            'reference_mode_available': True,
            'note': 'Generated help uses the selected lesson and recent conversation. Without a configured provider, the tutor returns labeled lesson references and practice prompts.'}

@router.post("/explain", response_model=AIExplainResponse)
def explain_concept(
    payload: AIExplainRequest,
    user: User = Depends(get_current_student),
    db: Session = Depends(get_db)
):
    unit_title = None
    notes_text = None
    cheat_sheet = None
    subject_name = None
    sources = []
    practice_text = None

    if payload.unit_id:
        unit = db.query(StudyUnit).filter(StudyUnit.id == payload.unit_id).first()
        if not unit:
            raise HTTPException(404, "Published study unit not found")
        require_unit_access(db, user, unit)
        if unit:
            unit_title = unit.title
            notes_text = unit.notes_markdown
            cheat_sheet = unit.cheat_sheet_markdown
            practice_text = unit.viva_flashcards_json
            sources.append({'title': unit.title, 'url': f'/study/{unit.subject_id}/unit/{unit.id}', 'kind': 'lesson'})
            if unit.source_url and unit.source_url.startswith(('https://', 'http://')):
                sources.append({'title': 'Lesson source / curriculum reference', 'url': unit.source_url, 'kind': 'reference'})
            if unit.subject:
                subject_name = unit.subject.name

    result = ai_engine.explain_topic(
        query=payload.query,
        language=payload.language,
        comprehension_level=payload.comprehension_level or "beginner",
        unit_title=unit_title,
        notes_text=notes_text,
        cheat_sheet=cheat_sheet,
        subject_name=subject_name, mode=payload.mode, practice_text=practice_text,
        history=[turn.model_dump() for turn in payload.history],
        allow_generation=has_active_pass(db, user)
    )
    result['sources'] = sources

    return AIExplainResponse(**result)

@router.post("/mnemonic", response_model=AIMnemonicResponse)
def generate_mnemonic(
    payload: AIMnemonicRequest,
    user: User = Depends(get_current_student),
    db: Session = Depends(get_db)
):
    unit_title = None
    if payload.unit_id:
        unit = db.query(StudyUnit).filter(StudyUnit.id == payload.unit_id).first()
        if not unit:
            raise HTTPException(404, "Published study unit not found")
        require_unit_access(db, user, unit)
        if unit:
            unit_title = unit.title

    result = ai_engine.generate_mnemonic(
        topic=payload.topic,
        unit_title=unit_title
    )

    return AIMnemonicResponse(**result)

@router.post("/viva-simulator", response_model=AIVivaResponse)
def simulate_viva(
    payload: AIVivaRequest,
    user: User = Depends(get_current_student),
    db: Session = Depends(get_db)
):
    subject_code = payload.subject_code or "ANAT-101"
    if payload.subject_id:
        sub = db.query(Subject).filter(Subject.id == payload.subject_id).first()
        if sub:
            subject_code = sub.code

    result = ai_engine.evaluate_viva(
        subject_code=subject_code,
        question_index=payload.question_index,
        student_answer=payload.student_answer
    )

    return AIVivaResponse(**result)

@router.post("/grade-seq", response_model=AIGradeSeqResponse)
def grade_seq_answer(
    payload: AIGradeSeqRequest,
    user: User = Depends(get_current_student),
    db: Session = Depends(get_db)
):
    result = ai_engine.grade_seq(
        question_text=payload.question_text,
        student_answer=payload.student_answer,
        max_marks=payload.marking_scheme_max
    )

    return AIGradeSeqResponse(**result)

@router.get("/sample-seqs")
def get_sample_past_paper_seqs(user: User = Depends(get_current_student)):
    """Original exercises; no unverified university/year attribution."""
    from app.seeds.reviewed_content import PACKS
    result = []
    for key, track in (("programming-c", "BS CS"), ("databases", "BS CS"), ("anatomy", "BSN")):
        pack = PACKS.get(key)
        if not pack:
            continue
        for lesson in pack[1][:2]:
            result.append(dict(id=len(result)+1, track=track, subject=key,
                year="Original practice — not a past paper", question=lesson[4],
                marking_scheme_max=5.0, high_yield_keywords=[], source_url=pack[0]))
    return result

@router.post("/convert-handout", response_model=HandoutConvertResponse)
def convert_teacher_handout(
    payload: HandoutConvertRequest,
    user: User = Depends(get_current_student),
    db: Session = Depends(get_db)
):
    """Converts pasted teacher slides or raw lecture notes into 3-step high-yield notes, flashcards, and MCQs."""
    if not payload.raw_text.strip():
        raise HTTPException(status_code=400, detail="Lecture text or slide notes cannot be empty.")

    result = ai_engine.convert_handout(
        title=payload.title,
        raw_text=payload.raw_text,
        domain=payload.domain or "medical"
    )

    return HandoutConvertResponse(**result)


