"""Run migrations/seeds twice in a new disposable PostgreSQL schema.

Set POSTGRES_TEST_URL to a staging PostgreSQL database. This does not migrate
existing production data; validate a restored staging copy separately.
"""
import os
import uuid
import hashlib
import subprocess
from sqlalchemy import create_engine, text, inspect
from sqlalchemy.orm import Session
from app.database import Base
from app.models import Subject, StudyUnit, MCQQuestion, AcademicCategory, ProgramTrack, User, StudentProgress
from app.content_migrations import migrate_content_schema
from app.security_migrations import migrate_security_schema
from app.seeds.main_seed import run_all_seeds


def main():
    url = os.environ.get('POSTGRES_TEST_URL', '')
    if not url.startswith(('postgresql://', 'postgresql+psycopg2://')):
        raise SystemExit('Set POSTGRES_TEST_URL to a staging PostgreSQL connection URL.')
    url = url.replace('postgresql://', 'postgresql+psycopg2://', 1)
    schema = 'prepvault_test_' + uuid.uuid4().hex
    control = create_engine(url)
    with control.begin() as connection:
        connection.execute(text(f'CREATE SCHEMA "{schema}"'))
    engine = create_engine(url, connect_args={'options': f'-csearch_path={schema}'})
    try:
        Base.metadata.create_all(engine)
        # A minimal pre-upgrade course and student history expose migration behavior
        # that an empty database cannot exercise. All records exist only in this schema.
        with Session(engine) as db:
            db.add(AcademicCategory(id=100001, name='Legacy QA category', slug='legacy-qa'))
            db.flush()
            db.add(ProgramTrack(id=100001, category_id=100001, title='Legacy QA track', slug='legacy-qa'))
            db.flush()
            db.add(Subject(id=100001, track_id=100001, code='LEGACY-QA', name='Legacy QA course'))
            db.add(User(id=100001, phone_number='postgres-qa-only', full_name='Isolated QA fixture', hashed_password='not-a-login-hash'))
            db.flush()
            db.add(StudyUnit(id=100001, subject_id=100001, unit_number=1, title='Legacy QA unit', notes_markdown='Fixture',
                             past_papers_markdown='', cheat_sheet_markdown='', viva_flashcards_json='[]'))
            db.flush()
            db.add(StudentProgress(user_id=100001, unit_id=100001))
            db.commit()
        with engine.begin() as connection:
            for table in ('subjects', 'study_units', 'mcq_questions'):
                for column in ('publication_status', 'quality_note', 'source_url'):
                    connection.execute(text(f'ALTER TABLE {table} DROP COLUMN {column} CASCADE'))
            for column in ('curriculum_id', 'canonical_key'):
                connection.execute(text(f'ALTER TABLE subjects DROP COLUMN {column} CASCADE'))
            connection.execute(text('ALTER TABLE subjects ALTER COLUMN credit_hours TYPE INTEGER'))
            for table in ('payments', 'enrollments'):
                for column in ('scope_track_id', 'scope_level'):
                    connection.execute(text(f'ALTER TABLE {table} DROP COLUMN {column}'))
        for iteration in range(2):
            migrate_content_schema(engine)
            migrate_security_schema(engine)
            with Session(engine) as db:
                before = tuple(db.query(model).count() for model in (Subject, StudyUnit, MCQQuestion))
                run_all_seeds(db)
                after = tuple(db.query(model).count() for model in (Subject, StudyUnit, MCQQuestion))
                if iteration == 1 and before != after:
                    raise AssertionError('Second seed changed content counts.')
                assert db.get(Subject, 100001).publication_status == 'review_required'
                assert db.query(StudentProgress).filter_by(user_id=100001, unit_id=100001).count() == 1
        expected = {'learning_plans', 'question_reviews', 'outcome_manifests', 'academic_reviews'}
        if not expected <= set(inspect(engine).get_table_names()):
            raise AssertionError('Learning/review tables missing.')
        print(f'PostgreSQL migration and seed checks passed: {after}')
        container = os.environ.get('POSTGRES_QA_CONTAINER')
        if container:
            # Only the disposable harness supplies this path; no production dump is taken.
            if not container.startswith('prepvault-qa-'):
                raise ValueError('Restore test requires a disposable QA container.')
            subprocess.run(['docker','exec',container,'createdb','-U','postgres','prepvault_restore'], check=True, capture_output=True, timeout=30)
            dump = subprocess.run(['docker','exec',container,'pg_dump','-U','postgres','--schema',schema,'--no-owner','postgres'],
                                  check=True, capture_output=True, timeout=60).stdout
            subprocess.run(['docker','exec','-i',container,'psql','-U','postgres','-X','--set','ON_ERROR_STOP=on',
                            '--single-transaction','prepvault_restore'], input=dump, check=True, capture_output=True, timeout=60)
            from sqlalchemy.engine import make_url
            restored = create_engine(make_url(url).set(database='prepvault_restore'), connect_args={'options': f'-csearch_path={schema}'})
            def fingerprints(target):
                result = {}
                with target.connect() as connection:
                    for table in Base.metadata.sorted_tables:
                        rows = connection.execute(table.select()).fetchall()
                        hashes = sorted(hashlib.sha256(repr(tuple(row)).encode()).hexdigest() for row in rows)
                        result[table.name] = (len(rows), hashlib.sha256(''.join(hashes).encode()).hexdigest())
                return result
            try:
                assert fingerprints(engine) == fingerprints(restored), 'Restored PostgreSQL contents differ.'
                print('PostgreSQL pg_dump/psql restore verified: every application table fingerprint matches.')
            finally:
                restored.dispose()
    finally:
        engine.dispose()
        with control.begin() as connection:
            connection.execute(text(f'DROP SCHEMA "{schema}" CASCADE'))
        control.dispose()


if __name__ == '__main__':
    main()
