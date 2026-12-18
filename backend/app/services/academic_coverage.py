"""Keep authored objectives, official outcomes and academic attestation separate."""
import hashlib
import json
from app.models import StudyUnit, MCQQuestion, OutcomeManifest, AcademicReview, Subject
from app.services.source_outcomes import source_sample


def content_digest(db, subject_id):
    units = db.query(StudyUnit).filter_by(subject_id=subject_id).order_by(StudyUnit.id).all()
    questions = db.query(MCQQuestion).filter_by(subject_id=subject_id).order_by(MCQQuestion.id).all()
    manifest = db.get(OutcomeManifest, subject_id)
    subject = db.query(Subject).filter_by(id=subject_id).first()
    data = {'manifest': manifest.payload_json if manifest else source_sample(db, subject) if subject else None,
            'units': [(u.id, u.title, u.notes_markdown, u.past_papers_markdown, u.cheat_sheet_markdown,
                       u.viva_flashcards_json, u.source_url, u.publication_status) for u in units],
            'questions': [(q.id, q.stem, q.option_a, q.option_b, q.option_c, q.option_d,
                           q.correct_option, q.explanation, q.source_url, q.publication_status) for q in questions]}
    return hashlib.sha256(json.dumps(data, sort_keys=True, ensure_ascii=False).encode()).hexdigest()


def academic_coverage(db, subject):
    manifest = db.get(OutcomeManifest, subject.id)
    payload = json.loads(manifest.payload_json) if manifest else source_sample(db, subject)
    units = {u.id for u in db.query(StudyUnit).filter_by(subject_id=subject.id, publication_status='published').all()}
    questions = {q.id for q in db.query(MCQQuestion).filter_by(subject_id=subject.id, publication_status='published').all() if q.unit_id in units}
    outcomes = []
    for row in payload['outcomes']:
        lessons = [x for x in row['unit_ids'] if x in units]
        assessments = [x for x in row['question_ids'] if x in questions]
        status = 'mapped' if lessons and assessments else 'assessment_missing' if lessons else 'lesson_missing'
        outcomes.append({**row, 'unit_ids': lessons, 'question_ids': assessments, 'status': status})
    review = db.query(AcademicReview).filter_by(subject_id=subject.id).order_by(AcademicReview.id.desc()).first()
    current = bool(review and review.content_digest == content_digest(db, subject.id))
    return {'scope': payload['scope'], 'revision': manifest.revision if manifest else 0,
        'outcomes': outcomes, 'listed_outcomes': len(outcomes),
        'mapped_outcomes': sum(o['status'] == 'mapped' for o in outcomes),
        'review_status': review.decision if current else 'outdated' if review else 'not_reviewed',
        'reviewer': review.reviewer_name if current else None,
        'note': 'Mappings are editorial records. A sample is not a complete syllabus; approval records an external reviewer’s attestation, not institutional accreditation.'}
