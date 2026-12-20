"""BSN practice inventory; policy evidence is separate from a paper blueprint."""
from app.models import Subject, StudyUnit, MCQQuestion
from app.services.entitlements import accessible_mcqs
from app.services.official_updates import updates_for

CURRICULUM = 'UHS_BSN_COMPASS_2025'
SOURCE = 'https://www.uhs.edu.pk/downloads/UHSNewsletter%2CNovember2025.pdf#page=10'


def bsn_preparation(db, user):
    subjects = db.query(Subject).filter_by(track_id=6, curriculum_id=CURRICULUM,
        publication_status='published').order_by(Subject.level_number, Subject.id).all()
    ids = [s.id for s in subjects]
    units = db.query(StudyUnit).filter(StudyUnit.subject_id.in_(ids), StudyUnit.publication_status == 'published').all()
    questions = accessible_mcqs(db.query(MCQQuestion), db, user).join(
        StudyUnit, MCQQuestion.unit_id == StudyUnit.id).filter(
        MCQQuestion.subject_id.in_(ids), MCQQuestion.publication_status == 'published',
        StudyUnit.publication_status == 'published', StudyUnit.subject_id == MCQQuestion.subject_id,
        MCQQuestion.correct_option.in_(['A','B','C','D'])).all()
    rows = []
    for s in subjects:
        unique = {}
        for q in questions:
            if q.subject_id == s.id:
                unique.setdefault(' '.join(q.stem.split()).casefold(), q)
        rows.append(dict(id=s.id, name=s.name, semester=s.level_number, course_code=s.code,
            available_unique_mcqs=len(unique), published_lessons=sum(u.subject_id == s.id for u in units),
            difficulty={d: sum(q.difficulty == d for q in unique.values()) for d in ('Easy','Medium','Hard')},
            first_unit_id=next((u.id for u in sorted(units, key=lambda u:u.unit_number) if u.subject_id == s.id), None)))
    return dict(curriculum_id=CURRICULUM, curriculum_label='UHS COMPASS 2025 — confirm your college/batch',
        policy=dict(status='general_policy_confirmed', source_url=SOURCE, checked_at='2026-12-01',
            source_locator='November 2025 newsletter, page 10 of 14',
            summary='UHS announces a move to MCQ-only written examinations from 2026 and reports MCQ assessment training for nursing faculty.',
            bsn_paper_blueprint_verified=False, question_count=None, duration_minutes=None,
            negative_marking=None, pass_mark=None,
            note='Batch-specific implementation and paper parameters remain unverified. MCQ practice does not replace supervised practical assessment.',
            rechecked_at='2026-12-19',
            recheck_note='UHS newsletters to October 2026 and the nursing date-sheet portal were re-checked; no BSN MCQ paper structure is published. UHS semester final-term exams for session 2024-25 match the COMPASS semester-3 courses.',
            source_updates=updates_for(CURRICULUM)),
        courses=rows, practice_scope='Original revision questions; availability is not full syllabus coverage or independent academic approval.',
        full_official_mock_available=False)
