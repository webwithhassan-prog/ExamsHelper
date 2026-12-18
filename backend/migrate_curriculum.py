"""Back up local SQLite, migrate additively, import versioned content and write audit.

Run from backend: python migrate_curriculum.py
PostgreSQL deployments must take their normal managed backup before this command.
"""
import json
import sqlite3
from datetime import datetime, timezone
from pathlib import Path
from sqlalchemy import text
from app.database import engine, Base, SessionLocal
from app.content_migrations import migrate_content_schema
from app.seeds.main_seed import run_all_seeds
from app.services.content_quality import audit
from app.services.curriculum_registry import CURRICULA
from app.models import Subject, StudyUnit, MCQQuestion


def main():
    root = Path(__file__).resolve().parent.parent
    backup_path = None
    if engine.url.get_backend_name() == "sqlite" and engine.url.database not in (None, ":memory:"):
        source_path = Path(engine.url.database).resolve()
        if source_path.exists():
            backups = root / "backups"
            backups.mkdir(exist_ok=True)
            backup_path = backups / ("curriculum-snapshot-" + datetime.now(timezone.utc).strftime("%Y%m%dT%H%M%S%fZ") + ".db")
            with sqlite3.connect(str(source_path)) as source, sqlite3.connect(str(backup_path)) as destination:
                source.backup(destination)
            print(f"Database backup: {backup_path}")
    Base.metadata.create_all(engine)
    migrate_content_schema(engine)
    from app.security_migrations import migrate_security_schema
    migrate_security_schema(engine)
    with SessionLocal() as db:
        history_tables = ["users", "student_progress", "payments", "enrollments", "mistake_notebook_items", "bookmarked_items"]
        from sqlalchemy import inspect
        tables = set(inspect(engine).get_table_names())
        history_tables = [name for name in history_tables if name in tables]
        before = {name: db.execute(text(f"SELECT COUNT(*) FROM {name}")).scalar_one() for name in history_tables}
        run_all_seeds(db)
        after = {name: db.execute(text(f"SELECT COUNT(*) FROM {name}")).scalar_one() for name in history_tables}
        if before != after:
            raise RuntimeError("Student-history row counts changed; inspect backup before proceeding.")
        report = {"backup": str(backup_path), "history_before": before, "history_after": after, **audit(db)}
        report["curricula"] = []
        for version, curriculum in CURRICULA.items():
            subjects = db.query(Subject).filter_by(curriculum_id=version).all()
            courses = []
            for subject in subjects:
                units = db.query(StudyUnit).filter_by(subject_id=subject.id, publication_status="published").count()
                questions = db.query(MCQQuestion).filter_by(subject_id=subject.id, publication_status="published").count()
                courses.append(dict(id=subject.id, code=subject.code, name=subject.name, semester=subject.level_number,
                                    canonical_key=subject.canonical_key, units=units, questions=questions,
                                    coverage="selection_required" if subject.canonical_key == "elective" else "partial" if units else "not_ready"))
            report["curricula"].append(dict(id=version, name=curriculum["name"], source_url=curriculum["source_url"], courses=courses))
        courses = [course for curriculum in report['curricula'] for course in curriculum['courses']]
        from app.seeds.reviewed_content import PACKS
        unique_lessons = {lesson[0] for _, lessons in PACKS.values() for lesson in lessons}
        report['coverage_summary'] = dict(course_placements=len(courses),
            named_courses=sum(c['canonical_key'] != 'elective' for c in courses),
            named_courses_with_revision=sum(c['canonical_key'] != 'elective' and c['units'] > 0 for c in courses),
            elective_slots_requiring_selection=sum(c['canonical_key'] == 'elective' for c in courses),
            unique_authored_lesson_titles=len(unique_lessons),
            complete_official_outcome_coverage_certified=False)
    target = root / "CURRICULUM_AUDIT.json"
    target.write_text(json.dumps(report, indent=2, ensure_ascii=False), encoding="utf-8")
    print(json.dumps({k:v for k,v in report.items() if k != "curricula"}, indent=2))
    print(f"Audit written: {target}")


if __name__ == "__main__":
    main()
