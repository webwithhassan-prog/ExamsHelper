from typing import Optional, List
from fastapi import APIRouter, Depends, Query, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import or_
from app.database import get_db
from app.models import (
    AcademicCategory, ProgramTrack, Subject, StudyUnit, MCQQuestion, User, StudentProgress, BookmarkedItem
)
from app.schemas import (
    AcademicCategoryResponse, ProgramTrackResponse, SubjectResponse,
    StudyUnitSummary, SearchResultItem
)
from app.utils.cache import ttl_cache
from app.services.curriculum_mapper import (
    get_all_university_presets, apply_university_preset_mapping,
    get_reference_textbook_for_subject
)
from app.services.curriculum_registry import CURRICULA, ALIASES, DEFAULTS, presets
from app.services.syllabus_cohorts import COHORTS
from app.services.learning_resources import course_resources, course_requirements
from app.security import get_optional_student

router = APIRouter(prefix="/catalog", tags=["Academic Catalog & Hierarchy"])


def learner_flags(db, user):
    if not user:
        return set(), set()
    completed = {row[0] for row in db.query(StudentProgress.unit_id).filter_by(user_id=user.id).all()}
    bookmarked = {row[0] for row in db.query(BookmarkedItem.item_id).filter_by(user_id=user.id, item_type='unit').all()}
    return completed, bookmarked

@router.get("/university-presets")
def get_university_presets():
    return presets()


@router.get("/syllabus-choices")
def get_syllabus_choices():
    return COHORTS


def content_metadata(subject, db):
    curriculum = CURRICULA.get(subject.curriculum_id, {})
    count = db.query(StudyUnit).filter_by(subject_id=subject.id).count()
    selection = subject.canonical_key == "elective"
    supplement = subject.curriculum_id == 'LOCAL_PNC_FOUNDATIONS_2026'
    return dict(curriculum_id=subject.curriculum_id, curriculum_version=curriculum.get("version"),
                source_url=subject.source_url, coverage_status="selection_required" if selection else "partial" if count else "not_ready",
                coverage_note="Editorial nursing foundations; official exam blueprint unverified. Clinical cases require review." if supplement else "College selection required: this slot does not identify a subject or its syllabus." if selection else "Original revision lessons; full outcome and assessment coverage is not yet certified." if count else "Scheme verified; study material is awaiting subject-specific review.",
                mcq_count=db.query(MCQQuestion).filter_by(subject_id=subject.id).count())


@router.get("/curricula")
def get_curriculum_registry():
    return [{"id": key, **value} for key, value in CURRICULA.items()]


@router.get("/subjects/{subject_id}/coverage")
def get_subject_coverage(subject_id: int, db: Session = Depends(get_db)):
    subject = db.query(Subject).filter_by(id=subject_id).first()
    if not subject:
        raise HTTPException(status_code=404, detail="Published subject not found")
    units = db.query(StudyUnit).filter_by(subject_id=subject_id).order_by(StudyUnit.unit_number).all()
    from app.seeds.reviewed_content import get_pack
    pack = get_pack(subject)
    lessons = pack[1] if pack else []
    from app.seeds.depth_expansion import depth_for_subject
    supplements = depth_for_subject(subject)
    by_title = {unit.title: unit for unit in units}
    from app.services.academic_coverage import academic_coverage
    return {
        **content_metadata(subject, db), "subject_id": subject.id,
        "subject_name": subject.name,
        "resources": course_resources(subject),
        "study_steps": course_requirements(subject),
        "selection_required": subject.canonical_key == "elective",
        "academic_coverage": academic_coverage(db, subject),
        "source": subject.source_url,
        "objectives": [{"objective": lesson[1], "unit_id": by_title[lesson[0]].id if lesson[0] in by_title else None,
                        "assessment": "Original practice", "review_status": "revision_only"}
                       for lesson in lessons] + [
                           {"objective": entry['lesson'][1],
                            "unit_id": by_title[entry['lesson'][0]].id if entry['lesson'][0] in by_title else None,
                            "assessment": "Original supplementary practice",
                            "review_status": "review_required" if entry['clinical'] else "revision_only"}
                           for entry in supplements],
        "remaining": ["Full official outcome-by-outcome coverage review", "Independent subject-expert review",
                      "Authenticated past-paper provenance", "Practical assessment and marking rubric where required"],
        "complete": False,
    }

@router.get("/categories", response_model=List[AcademicCategoryResponse])
def get_categories(db: Session = Depends(get_db)):
    cache_key = "catalog:categories"
    cached = ttl_cache.get(cache_key)
    if cached is not None:
        return cached

    cats = db.query(AcademicCategory).order_by(AcademicCategory.display_order).all()
    results = []
    for c in cats:
        t_count = db.query(ProgramTrack).filter(ProgramTrack.category_id == c.id).count()
        results.append(AcademicCategoryResponse(
            id=c.id,
            name=c.name,
            slug=c.slug,
            description=c.description,
            icon=c.icon,
            accent_color=c.accent_color,
            display_order=c.display_order,
            tracks_count=t_count
        ))
    ttl_cache.set(cache_key, results, ttl=300)
    return results

@router.get("/tracks", response_model=List[ProgramTrackResponse])
def get_tracks(
    category_id: Optional[int] = Query(None),
    category_slug: Optional[str] = Query(None),
    db: Session = Depends(get_db)
):
    cache_key = f"catalog:tracks:{category_id}:{category_slug}"
    cached = ttl_cache.get(cache_key)
    if cached is not None:
        return cached

    query = db.query(ProgramTrack)
    if category_id:
        query = query.filter(ProgramTrack.category_id == category_id)
    elif category_slug:
        cat = db.query(AcademicCategory).filter(AcademicCategory.slug == category_slug).first()
        if cat:
            query = query.filter(ProgramTrack.category_id == cat.id)

    tracks = query.all()
    results = []
    for t in tracks:
        cat = db.query(AcademicCategory).filter(AcademicCategory.id == t.category_id).first()
        s_count = db.query(Subject).filter(Subject.track_id == t.id).count()
        results.append(ProgramTrackResponse(
            id=t.id,
            category_id=t.category_id,
            category_name=cat.name if cat else "General",
            title=t.title,
            slug=t.slug,
            total_levels=t.total_levels,
            level_type=t.level_type,
            university_board_tags=t.university_board_tags,
            description=t.description,
            badge=t.badge,
            subjects_count=s_count
        ))
    ttl_cache.set(cache_key, results, ttl=300)
    return results

def _clean_param(val):
    if val is None or hasattr(val, 'default'):
        return None
    return val

@router.get("/subjects", response_model=List[SubjectResponse])
def get_subjects(
    track_id: Optional[int] = Query(None),
    track_slug: Optional[str] = Query(None),
    track: Optional[str] = Query(None),
    level_number: Optional[int] = Query(None),
    university_preset: Optional[str] = Query(None),
    db: Session = Depends(get_db),
    user: Optional[User] = Depends(get_optional_student)
):
    clean_track_id = _clean_param(track_id)
    clean_track_slug = _clean_param(track_slug)
    clean_track = _clean_param(track)
    clean_level_number = _clean_param(level_number)
    clean_preset = _clean_param(university_preset)

    effective_track_slug = clean_track_slug or clean_track
    cache_key = f"catalog:subjects:{user.id if user else 'public'}:{clean_track_id}:{effective_track_slug}:{clean_level_number}:{clean_preset}"
    cached = ttl_cache.get(cache_key)
    if cached is not None:
        return cached

    query = db.query(Subject)
    if clean_track_id:
        query = query.filter(Subject.track_id == clean_track_id)
    elif effective_track_slug:
        t = db.query(ProgramTrack).filter(ProgramTrack.slug == effective_track_slug).first()
        if t:
            query = query.filter(Subject.track_id == t.id)
        else:
            # Fallback for BSN / BSCS short codes
            slug_up = str(effective_track_slug).upper()
            if slug_up in ["BSN", "NURSING", "BS_NURSING"]:
                query = query.filter(Subject.track_id == 6)
            elif slug_up in ["BSCS", "CS", "BS_CS"]:
                query = query.filter(Subject.track_id == 7)
            elif slug_up in ["ENTRY", "MDCAT", "ECAT"]:
                query = query.filter(Subject.track_id.in_([4, 5]))
            elif slug_up in ["BOARD", "FSC", "MATRIC"]:
                query = query.filter(Subject.track_id.in_([1, 2, 3]))

    if clean_level_number:
        query = query.filter(Subject.level_number == clean_level_number)

    if clean_preset:
        version = ALIASES.get(clean_preset, clean_preset)
        if version not in CURRICULA:
            raise HTTPException(status_code=422, detail="This curriculum has not been source-verified. Choose a published version.")
        query = query.filter(Subject.curriculum_id == version)
    elif clean_track_id in DEFAULTS:
        query = query.filter(Subject.curriculum_id == DEFAULTS[clean_track_id])
    else:
        # One explicit default per program; never mix university versions.
        query = query.filter(Subject.curriculum_id.in_(list(DEFAULTS.values())))

    subjects = query.order_by(Subject.level_number, Subject.id).all()
    completed, bookmarked = learner_flags(db, user)
    results = []
    for s in subjects:
        units = db.query(StudyUnit).filter(StudyUnit.subject_id == s.id).order_by(StudyUnit.unit_number).all()
        track_obj = db.query(ProgramTrack).filter(ProgramTrack.id == s.track_id).first()
        unit_summaries = [
            StudyUnitSummary(
                id=u.id,
                subject_id=u.subject_id,
                unit_number=u.unit_number,
                title=u.title,
                estimated_read_time=u.estimated_read_time,
                exam_frequency_tag=u.exam_frequency_tag,
                is_high_yield=u.is_high_yield,
                is_free_preview=u.is_free_preview,
                is_completed=u.id in completed,
                is_bookmarked=u.id in bookmarked
            )
            for u in units
        ]

        is_lab_course = s.code.endswith("L") or "Lab" in s.name or "Clinical" in s.name or "OSPE" in s.name or "Practicum" in s.name
        sub_dict = {
            "id": s.id,
            "track_id": s.track_id,
            "track_title": track_obj.title if track_obj else "Program",
            "level_number": s.level_number,
            "code": s.code,
            "original_code": s.code,
            "name": s.name,
            "credit_hours": s.credit_hours,
            "total_units": len(units) if units else s.total_units,
            "is_high_demand": s.is_high_demand,
            "is_lab": is_lab_course,
            "course_type": "LAB" if is_lab_course else "THEORY",
            "description": s.description,
            "icon": s.icon,
            "paper_blueprint_json": s.paper_blueprint_json,
            "reference_textbook": get_reference_textbook_for_subject(s.code, s.name),
            "units": unit_summaries
        }

        # Apply multi-university preset mapping (e.g., FAST-NUCES, PU, UHS COMPASS)
        mapped_dict = {**sub_dict, **content_metadata(s, db)}

        # Filter by clean_level_number after applying preset if requested
        if clean_level_number and mapped_dict["level_number"] != clean_level_number:
            continue

        results.append(SubjectResponse(**mapped_dict))

    # Sort results by level_number, then id
    results.sort(key=lambda x: (x.level_number, x.id))
    ttl_cache.set(cache_key, results, ttl=300)
    return results

@router.get("/subjects/{subject_id}", response_model=SubjectResponse)
def get_subject_detail(subject_id: int, db: Session = Depends(get_db), user: Optional[User] = Depends(get_optional_student)):
    s = db.query(Subject).filter(Subject.id == subject_id).first()
    if not s:
        raise HTTPException(status_code=404, detail="Subject not found")

    units = db.query(StudyUnit).filter(StudyUnit.subject_id == s.id).order_by(StudyUnit.unit_number).all()
    completed, bookmarked = learner_flags(db, user)
    track_obj = db.query(ProgramTrack).filter(ProgramTrack.id == s.track_id).first()
    unit_summaries = [
        StudyUnitSummary(
            id=u.id,
            subject_id=u.subject_id,
            unit_number=u.unit_number,
            title=u.title,
            estimated_read_time=u.estimated_read_time,
            exam_frequency_tag=u.exam_frequency_tag,
            is_high_yield=u.is_high_yield,
            is_free_preview=u.is_free_preview,
            is_completed=u.id in completed,
            is_bookmarked=u.id in bookmarked
        )
        for u in units
    ]
    is_lab_course = s.code.endswith("L") or "Lab" in s.name or "Clinical" in s.name or "OSPE" in s.name or "Practicum" in s.name
    return SubjectResponse(
        **content_metadata(s, db),
        id=s.id,
        track_id=s.track_id,
        track_title=track_obj.title if track_obj else "Program",
        level_number=s.level_number,
        code=s.code,
        original_code=s.code,
        name=s.name,
        credit_hours=s.credit_hours,
        total_units=len(units) if units else s.total_units,
        is_high_demand=s.is_high_demand,
        is_lab=is_lab_course,
        course_type="LAB" if is_lab_course else "THEORY",
        description=s.description,
        icon=s.icon,
        paper_blueprint_json=s.paper_blueprint_json,
        reference_textbook=get_reference_textbook_for_subject(s.code, s.name),
        units=unit_summaries
    )

@router.get("/search", response_model=List[SearchResultItem])
def search_catalog(
    q: str = Query(..., min_length=1, description="Search term for Ctrl+K global search"),
    limit: int = Query(50, ge=1, le=200, description="Max search results to return"),
    offset: int = Query(0, ge=0, description="Pagination offset"),
    db: Session = Depends(get_db)
):
    query_str = f"%{q.strip().lower()}%"
    results = []

    # 1. Search Subjects
    subjects = db.query(Subject).filter(
        or_(
            Subject.name.ilike(query_str),
            Subject.code.ilike(query_str),
            Subject.description.ilike(query_str)
        )
    ).limit(limit).all()

    for s in subjects:
        track_obj = db.query(ProgramTrack).filter(ProgramTrack.id == s.track_id).first()
        results.append(SearchResultItem(
            id=s.id,
            type="subject",
            title=f"{s.name} ({s.code})",
            subtitle=f"{track_obj.title if track_obj else 'Subject'} • Level {s.level_number}",
            tag="Course Module",
            url=f"/explore?trackId={s.track_id}&level={s.level_number}&subjectId={s.id}&curriculum={s.curriculum_id or ''}"
        ))

    # 2. Search Units
    units = db.query(StudyUnit).filter(
        or_(
            StudyUnit.title.ilike(query_str),
            StudyUnit.exam_frequency_tag.ilike(query_str),
            StudyUnit.notes_markdown.ilike(query_str)
        )
    ).limit(limit).all()

    for u in units:
        sub = db.query(Subject).filter(Subject.id == u.subject_id).first()
        results.append(SearchResultItem(
            id=u.id,
            type="unit",
            title=f"Unit {u.unit_number}: {u.title}",
            subtitle=f"{sub.name if sub else 'Study Unit'} • {u.exam_frequency_tag}",
            tag="4-Tab Reader",
            url=f"/study/{u.subject_id}/unit/{u.id}"
        ))

    # 3. Search Tracks
    tracks = db.query(ProgramTrack).filter(
        or_(
            ProgramTrack.title.ilike(query_str),
            ProgramTrack.university_board_tags.ilike(query_str)
        )
    ).limit(limit).all()

    for t in tracks:
        results.append(SearchResultItem(
            id=t.id,
            type="track",
            title=t.title,
            subtitle=f"Tags: {t.university_board_tags}",
            tag="Program Track",
            url=f"/explore?trackId={t.id}"
        ))

    return results[offset : offset + limit]

@router.get("/summary-metrics")
def get_catalog_summary(db: Session = Depends(get_db)):
    total_categories = db.query(AcademicCategory).count()
    total_tracks = db.query(ProgramTrack).count()
    total_subjects = db.query(Subject).count()
    total_units = db.query(StudyUnit).count()
    total_mcqs = db.query(MCQQuestion).count()
    return {
        "total_categories": total_categories,
        "total_tracks": total_tracks,
        "total_subjects": total_subjects,
        "total_units": total_units,
        "total_mcqs": total_mcqs
    }
