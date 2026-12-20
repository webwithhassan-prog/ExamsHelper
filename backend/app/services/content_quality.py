"""Publication validation and non-destructive legacy quarantine."""
import re
from collections import Counter
from sqlalchemy import select
from app.models import Subject, StudyUnit, MCQQuestion

FILLER = ("key examination question #", "primary standard architectural mechanism",
          "this unit establishes the authoritative conceptual", "foundational structural framework")


def question_problem(q):
    if q.correct_option not in ("A", "B", "C", "D"):
        return "invalid_answer_key"
    options = [q.option_a, q.option_b, q.option_c, q.option_d]
    if any(not str(o or "").strip() for o in options):
        return "empty_option"
    if len({str(o).strip().casefold() for o in options}) != 4:
        return "duplicate_options"
    if any(marker in (q.stem + " " + " ".join(options)).casefold() for marker in FILLER):
        return "template_filler"
    if not q.explanation or not q.explanation.strip():
        return "missing_explanation"
    return None


def validate_publication(db):
    for q in db.scalars(select(MCQQuestion).where(MCQQuestion.publication_status == "published")):
        problem = question_problem(q)
        if problem:
            raise ValueError(f"MCQ {q.id}: {problem}")
        if not q.source_url or not q.unit_id:
            raise ValueError(f"MCQ {q.id}: missing source or learning-unit mapping")
        unit = db.get(StudyUnit, q.unit_id)
        if not unit or unit.subject_id != q.subject_id or unit.publication_status != "published":
            raise ValueError(f"MCQ {q.id}: invalid unit mapping")


def quarantine_legacy(db):
    """Never delete IDs, notes, questions, progress or mistake-notebook records."""
    known = set()
    for q in db.scalars(select(MCQQuestion).order_by(MCQQuestion.id)):
        if q.publication_status == "published" or q.release_key:  # release rows keep their own metadata
            continue
        problem = question_problem(q)
        fingerprint = (q.subject_id, re.sub(r"\s+", " ", q.stem).strip().casefold(),
                       q.option_a, q.option_b, q.option_c, q.option_d)
        if fingerprint in known:
            problem = problem or "duplicate_question"
        known.add(fingerprint)
        if problem:
            q.publication_status = "quarantined"
            q.quality_note = problem
        elif q.publication_status == "review_required":
            q.quality_note = "Legacy content: subject relevance, answer and provenance require editorial review."
    for s in db.scalars(select(Subject).where(Subject.curriculum_id.is_(None))):
        s.publication_status = "review_required"
        s.quality_note = "Legacy mixed curriculum retained for migration; not an approved placement."
    db.flush()


def audit(db):
    report = {}
    for model in (Subject, StudyUnit, MCQQuestion):
        records = db.scalars(select(model).execution_options(editorial_review=True)).all()
        report[model.__tablename__] = dict(Counter(r.publication_status for r in records))
    questions = db.scalars(select(MCQQuestion).execution_options(editorial_review=True)).all()
    report["quarantine_reasons"] = dict(Counter(q.quality_note for q in questions if q.publication_status == "quarantined"))
    return report
