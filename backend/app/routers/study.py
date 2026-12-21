from app.services.entitlements import require_unit_access
import json
from datetime import datetime, timezone
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import (
    User, StudyUnit, Subject, ProgramTrack, Enrollment,
    StudentProgress, BookmarkedItem
)
from app.schemas import (
    StudyUnitDetailResponse, BookmarkToggleRequest, BookmarkToggleResponse,
    ProgressToggleRequest, ProgressToggleResponse, FlashcardItem,
    ExamPredictorResponse, SubjectCompendiumResponse, FullCourseOutlineResponse
)
from app.security import get_current_student, get_optional_student
from app.utils.cache import ttl_cache
from app.services.deep_unit_layers import generate_deep_unit_layers
from app.services.curriculum_mapper import get_reference_textbook_for_subject
from app.services.exam_predictor import generate_exam_predictor_payload
from app.services.encyclopedic_subject_engine import (
    generate_encyclopedic_unit_content,
    generate_subject_compendium
)
from app.services.course_outline_engine import generate_full_course_outline_payload

router = APIRouter(prefix="/study", tags=["4-Tab Protected Study Reader"])

@router.get("/units/{unit_id}", response_model=StudyUnitDetailResponse)
def get_study_unit_content(
    unit_id: int,
    user: User = Depends(get_current_student),
    db: Session = Depends(get_db)
):
    # Publication can be withdrawn after a payload was cached.
    published_unit = db.query(StudyUnit).filter(StudyUnit.id == unit_id).first()
    if not published_unit:
        raise HTTPException(status_code=404, detail="Study unit is unavailable or awaiting review")
    # Check in-memory TTL cache for core unit content
    cache_key = f"unit_payload:{unit_id}"
    core = ttl_cache.get(cache_key)

    if core is None:
        unit = db.query(StudyUnit).filter(StudyUnit.id == unit_id).first()
        if not unit:
            raise HTTPException(status_code=404, detail="Study unit not found")

        subject = db.query(Subject).filter(Subject.id == unit.subject_id).first()
        track = db.query(ProgramTrack).filter(ProgramTrack.id == subject.track_id).first() if subject else None

        # Parse flashcards
        flashcards_list = []
        if unit.viva_flashcards_json:
            try:
                raw_fc = json.loads(unit.viva_flashcards_json)
                if isinstance(raw_fc, list):
                    for item in raw_fc:
                        if isinstance(item, dict):
                            flashcards_list.append(
                                FlashcardItem(
                                    q=str(item.get("q", "") or ""),
                                    a=str(item.get("a", "") or "")
                                )
                            )
            except Exception:
                flashcards_list = []

        # Only authored content is served. Title-based template generators are not
        # evidence of syllabus coverage and must not supplement published lessons.
        layers = {"mechanism_steps": [], "external_viva_qna": [], "inline_checks": []}
        encyclopedic = {"worked_numericals_and_cases": [], "subtopics_encyclopedia": [], "differential_matrices": []}

        core = {
            "id": unit.id,
            "subject_id": unit.subject_id,
            "subject_name": subject.name if subject else "Module",
            "subject_code": subject.code if subject else "CODE",
            "track_id": track.id if track else 0,
            "track_title": track.title if track else "Program",
            "level_number": subject.level_number if subject else 1,
            "unit_number": unit.unit_number,
            "title": unit.title,
            "estimated_read_time": unit.estimated_read_time,
            "exam_frequency_tag": unit.exam_frequency_tag,
            "is_high_yield": unit.is_high_yield,
            "is_free_preview": unit.is_free_preview,
            "source_url": unit.source_url,
            "review_label": unit.review_label,
            "coverage_status": "partial",
            "notes_markdown": unit.notes_markdown,
            "past_papers_markdown": unit.past_papers_markdown,
            "cheat_sheet_markdown": unit.cheat_sheet_markdown,
            "paper_blueprint_json": subject.paper_blueprint_json if subject else None,
            # Source-checked lessons list the sources they really used, so no general textbook is named for them.
            "reference_textbook": None if unit.release_key else get_reference_textbook_for_subject(subject.code, subject.name) if subject else "Standard HEC & University Curriculum Textbook",
            "executive_summary": layers.get("executive_summary"),
            "video_and_study_guide": layers.get("video_and_study_guide"),
            "flashcards": flashcards_list,
            "mechanism_steps": layers["mechanism_steps"],
            "external_viva_qna": layers["external_viva_qna"],
            "inline_checks": layers["inline_checks"],
            "worked_numericals_and_cases": encyclopedic["worked_numericals_and_cases"],
            "subtopics_encyclopedia": encyclopedic["subtopics_encyclopedia"],
            "differential_matrices": encyclopedic["differential_matrices"],
            "visual_mental_models": encyclopedic.get("visual_mental_models"),
            "cognitive_study_pack": encyclopedic.get("cognitive_study_pack"),
            "visual_and_cognitive_suite": encyclopedic.get("visual_and_cognitive_suite")
        }
        ttl_cache.set(cache_key, core, ttl=300)

    # Recheck the immutable purchase scope even when content came from the shared cache.
    require_unit_access(db, user, published_unit)

    # Check student-specific progress & bookmark status
    is_completed = db.query(StudentProgress).filter(
        StudentProgress.user_id == user.id,
        StudentProgress.unit_id == unit_id
    ).first() is not None

    is_bookmarked = db.query(BookmarkedItem).filter(
        BookmarkedItem.user_id == user.id,
        BookmarkedItem.item_type == "unit",
        BookmarkedItem.item_id == unit_id
    ).first() is not None

    return StudyUnitDetailResponse(
        **core,
        is_completed=is_completed,
        is_bookmarked=is_bookmarked
    )

@router.post("/bookmark", response_model=BookmarkToggleResponse)
def toggle_bookmark(
    req: BookmarkToggleRequest,
    user: User = Depends(get_current_student),
    db: Session = Depends(get_db)
):
    existing = db.query(BookmarkedItem).filter(
        BookmarkedItem.user_id == user.id,
        BookmarkedItem.item_type == req.item_type,
        BookmarkedItem.item_id == req.item_id
    ).first()

    if existing:
        db.delete(existing)
        db.commit()
        ttl_cache.invalidate_prefix("catalog:subjects:")
        return BookmarkToggleResponse(is_bookmarked=False, item_id=req.item_id, item_type=req.item_type)
    else:
        from app.services.entitlements import require_unit_access, accessible_mcqs
        if req.item_type == "unit":
            target = db.query(StudyUnit).filter_by(id=req.item_id).first()
            if not target:
                raise HTTPException(404, "Published study unit not found")
            require_unit_access(db, user, target)
        elif req.item_type == "mcq":
            from app.models import MCQQuestion
            target = accessible_mcqs(db.query(MCQQuestion), db, user).filter(MCQQuestion.id == req.item_id).first()
            if not target:
                raise HTTPException(404, "Accessible published question not found")
        else:
            raise HTTPException(422, "Bookmark type must be unit or mcq")
        new_bm = BookmarkedItem(
            user_id=user.id,
            item_type=req.item_type,
            item_id=req.item_id,
            created_at=datetime.now(timezone.utc)
        )
        db.add(new_bm)
        db.commit()
        ttl_cache.invalidate_prefix("catalog:subjects:")
        return BookmarkToggleResponse(is_bookmarked=True, item_id=req.item_id, item_type=req.item_type)

@router.post("/progress", response_model=ProgressToggleResponse)
def toggle_progress(
    req: ProgressToggleRequest,
    user: User = Depends(get_current_student),
    db: Session = Depends(get_db)
):
    if req.completed:
        from app.services.entitlements import require_unit_access
        unit = db.query(StudyUnit).filter_by(id=req.unit_id).first()
        if not unit:
            raise HTTPException(404, "Published study unit not found")
        require_unit_access(db, user, unit)
    existing = db.query(StudentProgress).filter(
        StudentProgress.user_id == user.id,
        StudentProgress.unit_id == req.unit_id
    ).first()

    if not req.completed and existing:
        db.delete(existing)
        db.commit()
        ttl_cache.invalidate_prefix("catalog:subjects:")
        return ProgressToggleResponse(unit_id=req.unit_id, is_completed=False, completed_at=None)
    elif req.completed and not existing:
        now = datetime.now(timezone.utc)
        prog = StudentProgress(
            user_id=user.id,
            unit_id=req.unit_id,
            completed_at=now
        )
        db.add(prog)
        db.commit()
        ttl_cache.invalidate_prefix("catalog:subjects:")
        return ProgressToggleResponse(unit_id=req.unit_id, is_completed=True, completed_at=now)
    else:
        return ProgressToggleResponse(
            unit_id=req.unit_id,
            is_completed=existing is not None,
            completed_at=existing.completed_at if existing else None
        )

@router.get("/subjects/{subject_id}/exam-predictor", response_model=ExamPredictorResponse)
def get_subject_exam_predictor(
    subject_id: int,
    user: User = Depends(get_current_student),
    db: Session = Depends(get_db)
):
    subject = db.query(Subject).filter(Subject.id == subject_id).first()
    if not subject:
        raise HTTPException(status_code=404, detail="Subject not found")

    raise HTTPException(status_code=409, detail="This generated supplement is awaiting academic review. Use the source-linked lessons and official syllabus.")

    track = db.query(ProgramTrack).filter(ProgramTrack.id == subject.track_id).first()
    track_slug = track.slug if track else "bsn"
    units = db.query(StudyUnit).filter(StudyUnit.subject_id == subject.id).order_by(StudyUnit.unit_number).all()

    payload = generate_exam_predictor_payload(
        subject_id=subject.id,
        subject_name=subject.name,
        subject_code=subject.code,
        track_slug=track_slug,
        units=units
    )
    return payload


@router.get("/subjects/{subject_id}/compendium", response_model=SubjectCompendiumResponse)
def get_subject_compendium(
    subject_id: int,
    user: User = Depends(get_current_student),
    db: Session = Depends(get_db)
):
    subject = db.query(Subject).filter(Subject.id == subject_id).first()
    if not subject:
        raise HTTPException(status_code=404, detail="Subject not found")

    raise HTTPException(status_code=409, detail="This generated supplement is awaiting academic review. Use the source-linked lessons and official syllabus.")

    track = db.query(ProgramTrack).filter(ProgramTrack.id == subject.track_id).first()
    track_slug = track.slug if track else "bsn"
    units = db.query(StudyUnit).filter(StudyUnit.subject_id == subject.id).order_by(StudyUnit.unit_number).all()

    return generate_subject_compendium(
        subject_id=subject.id,
        subject_name=subject.name,
        subject_code=subject.code,
        track_slug=track_slug,
        units=units
    )

@router.get("/subjects/{subject_id}/full-outline", response_model=FullCourseOutlineResponse)
def get_subject_full_outline(
    subject_id: int,
    user: Optional[User] = Depends(get_optional_student),
    db: Session = Depends(get_db)
):
    subject = db.query(Subject).filter(Subject.id == subject_id).first()
    if not subject:
        raise HTTPException(status_code=404, detail="Subject not found")

    raise HTTPException(status_code=409, detail="This generated supplement is awaiting academic review. Use the source-linked lessons and official syllabus.")

    ref_textbook = get_reference_textbook_for_subject(subject.code, subject.name)
    return generate_full_course_outline_payload(
        subject_id=subject.id,
        subject_code=subject.code,
        subject_name=subject.name,
        credit_hours=subject.credit_hours,
        reference_textbook=ref_textbook
    )


