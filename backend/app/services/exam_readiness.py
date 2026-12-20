"""Official pattern checks are separate from having enough reviewed assessment content."""
from app.models import Subject, MCQQuestion
from app.services.entitlements import accessible_mcqs
from app.services.academic_coverage import academic_coverage
from app.services.official_updates import updates_for

MDCAT_SOURCE = 'https://pmdc.pk/Documents/Others/Public%20Notice%20Regarding%20Opening%20of%20Online%20Registration%20Portal%20for%20MDCAT-2026.pdf'
MDCAT_COUNTS = {'mdcat-biology': 81, 'mdcat-chemistry': 45, 'mdcat-physics': 36, 'mdcat-english': 9, 'mdcat-logic': 9}


def mdcat_readiness(db, user):
    sections = []
    for key, required in MDCAT_COUNTS.items():
        subject = db.query(Subject).filter_by(curriculum_id='PMDC_MDCAT_2026', canonical_key=key).first()
        questions = accessible_mcqs(db.query(MCQQuestion), db, user).filter_by(subject_id=subject.id).all() if subject else []
        unique = {q.stem.strip().casefold() for q in questions}
        coverage = academic_coverage(db, subject) if subject else {}
        reviewed = coverage.get('scope') == 'full_transcription' and coverage.get('review_status') == 'approved'
        sections.append(dict(subject=subject.name if subject else key, required=required, available_unique=len(unique),
                             shortage=max(0, required-len(unique)), full_scope_reviewed=reviewed))
    return {'curriculum': 'PMDC_MDCAT_2026', 'source_url': MDCAT_SOURCE, 'source_locator': 'Page 2, Pattern of MDCAT-2026',
            'total_questions': 180, 'negative_marking': False, 'difficulty_counts': {'Easy': 27, 'Medium': 126, 'Hard': 27},
            'sections': sections, 'full_mock_available': False,
            'held_on': '2026-09-20', 'duration_minutes': None, 'pass_percentage': None,
            'source_updates': updates_for('PMDC_MDCAT_2026'),
            'note': 'Full official-pattern mocks are not released yet. Subject counts, unique question depth, difficulty distribution, complete outcome mapping and qualified review must all be satisfied. Existing practice is original revision, not an official past paper.'}
