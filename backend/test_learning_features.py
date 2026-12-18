import json
import unittest
from datetime import datetime, timedelta, date
from unittest.mock import patch
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool
from app.database import Base, get_db
from app.main import app
from app.models import User, Subject, StudyUnit, MCQQuestion, QuestionReview, StudentProgress, LearningPlan
from app.seeds.main_seed import run_all_seeds
from app.security import get_current_student, get_current_admin
from app.services.learning_planner import record_review, plan_summary


class LearningFeatureTests(unittest.TestCase):
    def setUp(self):
        self.engine = create_engine('sqlite://', connect_args={'check_same_thread': False}, poolclass=StaticPool)
        Base.metadata.create_all(self.engine)
        self.sessions = sessionmaker(bind=self.engine)
        with self.sessions() as db:
            run_all_seeds(db)
            db.add_all([User(id=901, full_name='Student', phone_number='test-one', hashed_password='unused', role='student'),
                        User(id=902, full_name='Other', phone_number='test-two', hashed_password='unused', role='student'),
                        User(id=903, full_name='Admin', phone_number='test-admin', hashed_password='unused', role='admin')])
            db.commit()
            subject = db.query(Subject).filter_by(code='CC-112').first()
            self.subject_id = subject.id
            self.unit_id = db.query(StudyUnit).filter_by(subject_id=subject.id).first().id
        self.user = User(id=901, role='student')
        def dependency():
            with self.sessions() as db:
                db.info['public_content'] = True
                yield db
        app.dependency_overrides[get_db] = dependency
        app.dependency_overrides[get_current_student] = lambda: self.user
        self.client = TestClient(app)

    def tearDown(self):
        self.client.close()
        app.dependency_overrides.clear()
        self.engine.dispose()

    def test_plan_is_private_and_reports_overflow(self):
        payload = dict(subject_id=self.subject_id, exam_date=date.today().isoformat(), daily_minutes=20)
        response = self.client.put('/api/learning/plans', json=payload)
        self.assertEqual(response.status_code, 200, response.text)
        self.assertGreater(response.json()['overflow_lessons'], 0)
        self.user = User(id=902, role='student')
        self.assertEqual(self.client.get('/api/learning/plans').json(), [])
        self.client.delete(f'/api/learning/plans/{self.subject_id}')
        self.user = User(id=901, role='student')
        self.assertEqual(len(self.client.get('/api/learning/plans').json()), 1)
        payload['exam_date'] = (date.today() - timedelta(days=1)).isoformat()
        self.assertEqual(self.client.put('/api/learning/plans', json=payload).status_code, 422)

    def test_practice_hides_answers_and_idempotent_submission_schedules_review(self):
        response = self.client.post('/api/learning/practice', json=dict(subject_id=self.subject_id, limit=3)).json()
        self.assertEqual(len(response['questions']), 3)
        self.assertNotIn('correct_option', response['questions'][0])
        payload = dict(attempt_id=response['attempt_id'], answers=[dict(mcq_id=q['id'], selected_option=None) for q in response['questions']])
        first = self.client.post('/api/mcq/submit-simulator', json=payload)
        self.assertEqual(first.status_code, 200, first.text)
        self.assertEqual(self.client.post('/api/mcq/submit-simulator', json=payload).json(), first.json())
        with self.sessions() as db:
            rows = db.query(QuestionReview).all()
            self.assertEqual(len(rows), 3)
            self.assertTrue(all(r.attempts == 1 and not r.last_correct for r in rows))
        weak = self.client.post('/api/learning/practice', json=dict(subject_id=self.subject_id, mode='weak')).json()
        self.assertEqual(len(weak['questions']), 3)
        self.user = User(id=902, role='student')
        self.assertEqual(self.client.post('/api/learning/practice', json=dict(subject_id=self.subject_id, mode='weak')).json()['questions'], [])

    def test_plan_progress_excludes_locked_lessons_and_other_students(self):
        with self.sessions() as db:
            units = db.query(StudyUnit).filter_by(subject_id=self.subject_id).order_by(StudyUnit.unit_number).all()
            for unit in units:
                unit.is_free_preview = False
            units[0].is_free_preview = units[1].is_free_preview = True
            db.add_all([StudentProgress(user_id=901, unit_id=units[0].id),
                        StudentProgress(user_id=902, unit_id=units[1].id)])
            db.flush()
            plan = LearningPlan(subject_id=self.subject_id, user_id=901, exam_date='2026-11-16', daily_minutes=40)
            summary = plan_summary(db, self.user, plan, today=date(2026, 11, 16))
            self.assertEqual(summary['available_lessons'], 2)
            self.assertEqual(summary['completed_lessons'], 1)
            self.assertEqual(summary['locked_lessons'], len(units) - 2)
            self.assertEqual(summary['today_lessons'], 1)
            self.assertEqual([u['unit_id'] for u in summary['schedule']], [units[1].id])
            expired = plan_summary(db, self.user, plan, today=date(2026, 11, 17))
            self.assertTrue(expired['exam_passed'])
            self.assertEqual(expired['today_lessons'], 0)
            self.assertEqual(expired['overflow_lessons'], 1)
            db.add(StudentProgress(user_id=901, unit_id=units[1].id))
            db.flush()
            finished = plan_summary(db, self.user, plan, today=date(2026, 11, 16))
            self.assertEqual(finished['completed_lessons'], 2)
            self.assertEqual(finished['schedule'], [])

    def test_progress_report_is_private_and_never_issues_certification(self):
        with self.sessions() as db:
            db.add(StudentProgress(user_id=901, unit_id=self.unit_id))
            db.commit()
        report = self.client.get('/api/learning/progress-report').json()
        self.assertEqual(report['lessons_marked_complete'], 1)
        self.assertFalse(report['certificate_issued'])
        self.assertEqual(report['questions_practised'], 0)
        self.user = User(id=902, role='student')
        self.assertEqual(self.client.get('/api/learning/progress-report').json()['lessons_marked_complete'], 0)

    def test_attempt_resume_requires_ownership_and_current_access(self):
        issued = self.client.post('/api/learning/practice', json=dict(subject_id=self.subject_id, limit=2)).json()
        route = '/api/mcq/attempts/' + issued['attempt_id']
        resumed = self.client.get(route)
        self.assertEqual(resumed.status_code, 200)
        self.assertNotIn('correct_option', resumed.json()['questions'][0])
        self.user = User(id=902, role='student')
        self.assertEqual(self.client.get(route).status_code, 404)
        self.user = User(id=901, role='student')
        with self.sessions() as db:
            db.query(StudyUnit).filter_by(subject_id=self.subject_id).update({'is_free_preview': False})
            db.commit()
        self.assertEqual(self.client.get(route).status_code, 409)

    def test_followup_uses_different_accessible_question_from_same_lesson(self):
        with self.sessions() as db:
            q = db.query(MCQQuestion).filter_by(subject_id=self.subject_id).first()
            original_id = q.id
            db.add(MCQQuestion(subject_id=q.subject_id, unit_id=q.unit_id, stem='Distinct test follow-up',
                option_a='A', option_b='B', option_c='C', option_d='D', correct_option='A',
                explanation='Test only.', publication_status='published'))
            db.commit()
        data = self.client.post('/api/learning/practice', json=dict(subject_id=self.subject_id,
            mode='followup', source_question_id=original_id)).json()
        self.assertTrue(data['questions'])
        self.assertNotIn(original_id, [q['id'] for q in data['questions']])
        self.assertEqual(self.client.post('/api/learning/practice', json=dict(subject_id=self.subject_id,
            mode='followup', source_question_id=-1)).status_code, 404)

    def test_cross_course_daily_budget_never_exceeds_total(self):
        from app.services.daily_budget import allocate_day
        plans = [dict(subject_id=i, subject_name=str(i), exam_date='2026-12-01', exam_passed=False,
                      due_questions=10, remaining_lessons=3, schedule=[dict(unit_id=i*10+j, title=str(j)) for j in range(3)]) for i in [1, 2]]
        for minutes in [20, 40, 60, 100, 480]:
            result = allocate_day(plans, minutes)
            self.assertLessEqual(sum(t['minutes'] for t in result['tasks']), minutes)
            lesson_ids = [t['unit_id'] for t in result['tasks'] if t['kind'] == 'lesson']
            self.assertEqual(len(lesson_ids), len(set(lesson_ids)))
        self.assertEqual({t['subject_id'] for t in allocate_day(plans, 60)['tasks'] if t['kind'] == 'lesson'}, {1, 2})
        plans[0]['exam_passed'] = True
        self.assertTrue(all(t['subject_id'] == 2 for t in allocate_day(plans, 60)['tasks']))

    def test_latest_batch_and_mock_readiness_do_not_claim_complete_coverage(self):
        subjects = self.client.get('/api/catalog/subjects', params={'track_id': 4}).json()
        self.assertTrue(all(s['curriculum_id'] == 'PMDC_MDCAT_2026' for s in subjects))
        readiness = self.client.get('/api/learning/exam-readiness').json()
        self.assertEqual(sum(s['required'] for s in readiness['sections']), 180)
        self.assertEqual(sum(readiness['difficulty_counts'].values()), 180)
        self.assertFalse(readiness['negative_marking'])
        self.assertFalse(readiness['full_mock_available'])
        self.assertTrue(any(s['shortage'] > 0 for s in readiness['sections']))
        self.assertEqual(self.client.get('/api/admin/academic/queue').status_code, 401)
        app.dependency_overrides[get_current_admin] = lambda: User(id=903, role='admin')
        queue = self.client.get('/api/admin/academic/queue').json()
        self.assertTrue(any(row['curriculum_id'] == 'PMDC_MDCAT_2026' for row in queue))

    def test_operational_checks_do_not_leak_configuration(self):
        from check_release_config import checks
        self.assertFalse(any(checks({})[k] for k in ['production_mode', 'private_signing_key', 'merchant_configured']))
        health = self.client.get('/api/health')
        self.assertEqual(health.status_code, 200)
        self.assertRegex(health.headers['X-Request-ID'], r'^[a-f0-9]{32}$')

    def test_spaced_review_same_day_and_wrong_answer_reset(self):
        with self.sessions() as db:
            q = db.query(MCQQuestion).filter_by(subject_id=self.subject_id).first()
            now = datetime(2026, 11, 15, 8)
            record_review(db, 901, q.id, True, now)
            record_review(db, 901, q.id, True, now + timedelta(hours=1))
            row = db.query(QuestionReview).one()
            self.assertEqual(row.consecutive_correct, 1)
            self.assertEqual(row.due_at, now + timedelta(days=1))
            record_review(db, 901, q.id, True, now + timedelta(days=1))
            self.assertEqual(row.due_at, now + timedelta(days=4))
            record_review(db, 901, q.id, False, now + timedelta(days=2))
            self.assertEqual(row.consecutive_correct, 0)
            self.assertEqual(row.due_at, now + timedelta(days=3))

    def test_practice_excludes_locked_and_withdrawn_content(self):
        with self.sessions() as db:
            db.query(StudyUnit).filter_by(subject_id=self.subject_id).update({'is_free_preview': False})
            db.commit()
        response = self.client.post('/api/learning/practice', json=dict(subject_id=self.subject_id)).json()
        self.assertEqual(response['questions'], [])

    def test_mapping_validation_and_stale_review(self):
        route = f'/api/admin/academic/subjects/{self.subject_id}'
        self.assertEqual(self.client.get(route).status_code, 401)
        app.dependency_overrides[get_current_admin] = lambda: User(id=903, role='admin')
        data = self.client.get(route).json()
        mapping = dict(expected_revision=0, scope='sample', outcomes=[dict(code='test-outcome', description='Explain the structure of a simple C program.',
            source_url='https://pu.edu.pk/home/bos2_pro/267/160', source_locator='Test fixture only; not a production transcription',
            unit_ids=[self.unit_id], question_ids=[data['questions'][0]['id']])])
        self.assertEqual(self.client.put(route + '/outcomes', json=mapping).status_code, 200)
        self.assertEqual(self.client.put(route + '/outcomes', json=mapping).status_code, 409)
        data = self.client.get(route).json()
        review = dict(content_digest=data['content_digest'], reviewer_name='Test reviewer', qualification='Testing fixture; no real academic approval',
            evidence='This is an isolated regression test, not real faculty approval.', decision='approved')
        self.assertEqual(self.client.post(route + '/reviews', json=review).status_code, 200)
        with self.sessions() as db:
            db.get(StudyUnit, self.unit_id).notes_markdown += '\nChanged example'
            db.commit()
        self.assertEqual(self.client.get(route).json()['review_status'], 'outdated')
        self.assertEqual(self.client.post(route + '/reviews', json=review).status_code, 409)
        mapping['expected_revision'] = 1
        mapping['outcomes'][0]['unit_ids'] = [999999]
        self.assertEqual(self.client.put(route + '/outcomes', json=mapping).status_code, 422)

    def test_official_samples_are_version_specific(self):
        coverage = self.client.get(f'/api/catalog/subjects/{self.subject_id}/coverage').json()['academic_coverage']
        self.assertEqual(coverage['scope'], 'sample')
        self.assertEqual(coverage['listed_outcomes'], 3)
        self.assertEqual(coverage['review_status'], 'not_reviewed')
        with self.sessions() as db:
            fast = db.query(Subject).filter_by(curriculum_id='FAST_BSCS_TENTATIVE_2026_11', code='CS1002').first()
            fast_id = fast.id
        coverage = self.client.get(f'/api/catalog/subjects/{fast_id}/coverage').json()['academic_coverage']
        self.assertEqual(coverage['scope'], 'not_transcribed')

    def test_additional_assessments_have_distinct_options_and_feedback(self):
        from app.seeds.assessment_depth import QUESTIONS
        for title, stem, options, key, difficulty, explanation, source in QUESTIONS:
            self.assertEqual(len(set(options)), 4, stem)
            self.assertIn(key, 'ABCD')
            self.assertIn(difficulty, ('Easy', 'Medium', 'Hard'))
            self.assertTrue(source.startswith('https://'))
            with self.sessions() as db:
                self.assertTrue(db.query(MCQQuestion).filter_by(stem=stem, publication_status='published').first(), title)


class BackupRecoveryTests(unittest.TestCase):
    def test_backup_restore_and_existing_destination_protection(self):
        import sqlite3
        import tempfile
        from pathlib import Path
        from contextlib import closing
        from verify_backup import verify_backup
        with tempfile.TemporaryDirectory() as folder:
            source = Path(folder) / 'source.db'
            destination = Path(folder) / 'backup.db'
            with closing(sqlite3.connect(source)) as db:
                db.execute('CREATE TABLE sample (id INTEGER PRIMARY KEY, body TEXT)')
                db.execute('INSERT INTO sample VALUES (?, ?)', (1, 'Restore evidence'))
                db.commit()
            report = json.loads(verify_backup(source, destination).read_text())
            self.assertTrue(report['all_table_contents_match'])
            self.assertEqual(report['tables']['sample'], 1)
            with self.assertRaises(ValueError):
                verify_backup(source, destination)
            with self.assertRaises(ValueError):
                verify_backup(source, source)


if __name__ == '__main__':
    unittest.main()
