"""Export every published curriculum's gaps and review inputs without student data."""
import json
from pathlib import Path
from app.database import SessionLocal
from app.models import Subject, StudyUnit, MCQQuestion
from app.services.academic_coverage import academic_coverage
from app.services.learning_resources import course_resources


def main():
    target = Path(__file__).resolve().parent.parent / 'docs' / 'academic-review-pack.json'
    with SessionLocal() as db:
        db.info['public_content'] = True
        courses = []
        for subject in db.query(Subject).order_by(Subject.curriculum_id, Subject.level_number, Subject.code):
            coverage = academic_coverage(db, subject)
            courses.append(dict(subject_id=subject.id, curriculum=subject.curriculum_id, code=subject.code,
                name=subject.name, semester=subject.level_number, selection_required=subject.canonical_key == 'elective',
                resources=course_resources(subject), coverage=coverage,
                units=[dict(id=u.id, title=u.title, notes=u.notes_markdown, practice=u.past_papers_markdown)
                       for u in db.query(StudyUnit).filter_by(subject_id=subject.id).all()],
                questions=[dict(id=q.id, unit_id=q.unit_id, stem=q.stem, options=[q.option_a,q.option_b,q.option_c,q.option_d],
                           key=q.correct_option, rationale=q.explanation, source=q.source_url, difficulty=q.difficulty)
                           for q in db.query(MCQQuestion).filter_by(subject_id=subject.id).all()]))
    target.write_text(json.dumps({'purpose':'Faculty review working pack; no approval is implied', 'courses':courses}, indent=2, ensure_ascii=False), encoding='utf-8')
    print(f'Exported {len(courses)} courses: {target}')


if __name__ == '__main__':
    main()
