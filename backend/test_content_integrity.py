"""Isolated regression tests; never connect to or seed the user's database."""
import unittest
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool
from fastapi.testclient import TestClient
from app.database import Base, get_db
from app.models import Subject, StudyUnit, MCQQuestion, User, StudentProgress
from app.main import app
from test_support import seeded_engine
from app.content_migrations import migrate_content_schema
from app.seeds.main_seed import run_all_seeds
from app.services.content_quality import question_problem
from app.services.curriculum_mapper import apply_university_preset_mapping
from app.security import get_current_student, create_access_token, get_current_user
from fastapi.security import HTTPAuthorizationCredentials
from app.routers.auth import logout_user
from app.utils.cache import ttl_cache


class ContentIntegrityTests(unittest.TestCase):
    def setUp(self):
        self.engine = seeded_engine(migrate=True)
        self.sessions = sessionmaker(bind=self.engine)
        def request_db():
            with self.sessions() as db:
                db.info["public_content"] = True
                yield db
        self.user = User(id=999, phone_number="review", full_name="Reviewer", role="student", is_active=True)
        app.dependency_overrides[get_db] = request_db
        app.dependency_overrides[get_current_student] = lambda: self.user
        self.client = TestClient(app)
        ttl_cache.invalidate_all()

    def tearDown(self):
        self.client.close()
        app.dependency_overrides.clear()
        ttl_cache.invalidate_all()
        self.engine.dispose()

    def test_seed_is_idempotent(self):
        with self.sessions() as db:
            counts = [db.query(m).count() for m in (Subject, StudyUnit, MCQQuestion)]
            run_all_seeds(db)
            self.assertEqual(counts, [db.query(m).count() for m in (Subject, StudyUnit, MCQQuestion)])
            self.assertEqual(db.query(User).count(), 0)

    def test_curriculum_placements_do_not_mix(self):
        pu = self.client.get('/api/catalog/subjects', params={'track_id':7, 'level_number':2}).json()
        pf = next(s for s in pu if s['code']=='CC-112')
        self.assertEqual(pf['name'], 'Programming Fundamentals')
        self.assertTrue(all(s['level_number']==2 for s in pu))
        fast = self.client.get('/api/catalog/subjects', params={'track_id':7, 'university_preset':'FAST_NUCES', 'level_number':1}).json()
        self.assertIn('CS1002', [s['code'] for s in fast])
        self.assertNotIn('CC-112', [s['code'] for s in fast])
        pu_db = self.client.get('/api/catalog/subjects', params={'track_id':7, 'level_number':3}).json()
        self.assertIn('CC-215', [s['code'] for s in pu_db])

    def test_programming_content_is_programming(self):
        courses = self.client.get('/api/catalog/subjects', params={'track_id':7}).json()
        pf = next(s for s in courses if s['code']=='CC-112')
        self.assertEqual(pf['total_units'],9)
        unit = self.client.get(f"/api/study/units/{pf['units'][0]['id']}")
        self.assertEqual(unit.status_code,200,unit.text)
        body=unit.json()
        self.assertIn('C programs',body['title'])
        self.assertIn('Worked example',body['notes_markdown'])
        self.assertEqual(body['mechanism_steps'],[])
        self.assertNotIn('Propositional Logic',body['notes_markdown'])
        coverage = self.client.get(f"/api/catalog/subjects/{pf['id']}/coverage").json()
        self.assertFalse(coverage['complete'])
        self.assertEqual(len(coverage['objectives']),9)
        self.assertTrue(any('parsing' in item['objective'].lower() for item in coverage['objectives']))

    def test_bad_and_unreviewed_content_is_hidden_without_deletion(self):
        with self.sessions() as db:
            subject=db.query(Subject).filter_by(code='CC-112').first()
            unit=db.query(StudyUnit).filter_by(subject_id=subject.id).first()
            bad=MCQQuestion(subject_id=subject.id,unit_id=unit.id,stem='Malformed answer fixture', option_a='a',option_b='b',option_c='c',option_d='d',correct_option='Medium',explanation='fixture',publication_status='published')
            draft=StudyUnit(subject_id=subject.id,unit_number=90,title='Unreviewed fixture',notes_markdown='Draft',past_papers_markdown='',cheat_sheet_markdown='',viva_flashcards_json='[]')
            db.add_all([bad,draft]);db.commit();bad_id=bad.id;draft_id=draft.id;subject_id=subject.id
        result=self.client.get('/api/mcq/questions',params={'subject_id':subject_id}).json()
        self.assertNotIn(bad_id,[q['id'] for q in result])
        self.assertEqual(self.client.get(f'/api/study/units/{draft_id}').status_code,404)
        self.assertEqual(self.client.get('/api/catalog/search',params={'q':'Unreviewed fixture'}).json(),[])
        with self.sessions() as db:
            self.assertIsNotNone(db.get(MCQQuestion,bad_id))
            self.assertIsNotNone(db.get(StudyUnit,draft_id))

    def test_removed_preset_does_not_silently_remap(self):
        self.assertEqual(self.client.get('/api/catalog/subjects',params={'track_id':7,'university_preset':'NUST_COMSATS'}).status_code,422)
        data={'id':1,'code':'CS-301','name':'Data Structures','level_number':3}
        self.assertEqual(apply_university_preset_mapping(data,'FAST_NUCES'),data)

    def test_no_generated_supplement_is_presented_as_official(self):
        with self.sessions() as db:
            subject=db.query(Subject).filter_by(code='CC-112').first();sid=subject.id
        self.assertEqual(self.client.get(f'/api/study/subjects/{sid}/full-outline').status_code,409)

    def test_board_and_entry_subject_separation(self):
        ssc=self.client.get('/api/catalog/subjects',params={'track_id':3,'level_number':1}).json()
        self.assertTrue(any('Chemistry' in s['name'] for s in ssc))
        self.assertFalse(any('Pakistan Studies' in s['name'] for s in ssc))
        net=self.client.get('/api/catalog/subjects',params={'track_id':5}).json()
        self.assertEqual(len(net),3)
        self.assertFalse(any('Chemistry' in s['name'] for s in net))
        mdcat=self.client.get('/api/catalog/subjects',params={'track_id':4}).json()
        self.assertEqual(len(mdcat),5)

    def test_logout_revokes_token(self):
        with self.sessions() as db:
            u=User(phone_number='test',full_name='Test',hashed_password='unused',role='student',is_active=True,active_session_token='s')
            db.add(u);db.commit()
            auth=HTTPAuthorizationCredentials(scheme='Bearer',credentials=create_access_token({'sub':'test','session_token':'s'}))
            logout_user(user=u,db=db)
            from fastapi import HTTPException
            with self.assertRaises(HTTPException):
                get_current_user(auth_header=auth,db=db)

    def test_question_validation(self):
        q=MCQQuestion(stem='Test',option_a='same',option_b='same',option_c='c',option_d='d',correct_option='A',explanation='reason')
        self.assertEqual(question_problem(q),'duplicate_options')

    def test_withdrawal_invalidates_reader_access_even_when_cached(self):
        with self.sessions() as db:
            unit=db.query(StudyUnit).filter_by(publication_status='published').first();uid=unit.id
        self.assertEqual(self.client.get(f'/api/study/units/{uid}').status_code,200)
        with self.sessions() as db:
            db.get(StudyUnit,uid).publication_status='quarantined';db.commit()
        self.assertEqual(self.client.get(f'/api/study/units/{uid}').status_code,404)

    def test_legacy_quarantine_preserves_history(self):
        from app.services.content_quality import quarantine_legacy
        with self.sessions() as db:
            subject=db.query(Subject).first()
            unit=db.query(StudyUnit).first()
            user=User(phone_number='history',full_name='History',hashed_password='unused',role='student')
            db.add(user);db.flush()
            progress=StudentProgress(user_id=user.id,unit_id=unit.id)
            bad=MCQQuestion(subject_id=subject.id,unit_id=unit.id,stem='Legacy key',option_a='a',option_b='b',option_c='c',option_d='d',correct_option='Medium',explanation='Legacy')
            db.add_all([progress,bad]);db.commit();pid=progress.id;qid=bad.id
            quarantine_legacy(db);db.commit()
            self.assertIsNotNone(db.get(StudentProgress,pid))
            self.assertEqual(db.get(MCQQuestion,qid).publication_status,'quarantined')

    def test_retired_question_cannot_be_silently_graded(self):
        response=self.client.post('/api/mcq/submit-simulator',json={'answers':[{'mcq_id':999999,'selected_option':'A'}], 'time_taken_seconds':10,'has_negative_marking':False})
        self.assertEqual(response.status_code,409,response.text)

    def test_all_named_courses_have_revision_and_resource_routes(self):
        from app.services.learning_resources import course_resources
        from app.seeds.reviewed_content import get_pack
        from app.seeds.depth_expansion import depth_for_subject
        with self.sessions() as db:
            for subject in db.query(Subject).filter_by(publication_status='published').all():
                self.assertTrue(course_resources(subject), subject.name)
                if subject.canonical_key == 'elective':
                    self.assertIsNone(get_pack(subject))
                else:
                    supplements = depth_for_subject(subject)
                    self.assertTrue(get_pack(subject) or supplements, subject.name)
                    if subject.canonical_key == 'pnc-foundation-safety':
                        self.assertTrue(all(row['clinical'] for row in supplements))
                        self.assertEqual(db.query(StudyUnit).filter_by(subject_id=subject.id, publication_status='published').count(), 0)
                        continue
                    self.assertGreater(db.query(StudyUnit).filter_by(subject_id=subject.id, publication_status='published').count(),0,subject.name)

    def test_coverage_matches_titles_even_after_unit_reordering(self):
        with self.sessions() as db:
            subject=db.query(Subject).filter_by(code='CC-112',curriculum_id='PU_BSCS_SNAPSHOT_2026_11').one()
            units=db.query(StudyUnit).filter_by(subject_id=subject.id).order_by(StudyUnit.unit_number).all()
            first_id=units[0].id
            units[0].unit_number=99
            sid=subject.id
            db.commit()
        response=self.client.get(f'/api/catalog/subjects/{sid}/coverage')
        self.assertEqual(response.status_code,200,response.text)
        data=response.json()
        self.assertEqual(data['objectives'][0]['unit_id'],first_id)
        self.assertFalse(data['complete'])
        self.assertTrue(data['resources'])

    def test_pnc_foundations_are_visible_without_claiming_exam_approval(self):
        response = self.client.get('/api/catalog/subjects', params={'track_id': 8})
        self.assertEqual(response.status_code, 200)
        courses = response.json()
        self.assertEqual(len(courses), 4)
        safety = next(s for s in courses if s['code'] == 'LOCAL-PNC-SAFETY')
        self.assertEqual(safety['total_units'], 0)
        self.assertTrue(all('blueprint unverified' in s['coverage_note'] for s in courses))
        for subject in courses:
            coverage = self.client.get(f"/api/catalog/subjects/{subject['id']}/coverage").json()
            self.assertFalse(coverage['complete'])
            self.assertTrue(coverage['objectives'])
            self.assertEqual(coverage['academic_coverage']['scope'], 'not_transcribed')
        presets = self.client.get('/api/catalog/university-presets').json()
        self.assertEqual(presets['TRACK_8'][0]['id'], 'LOCAL_PNC_FOUNDATIONS_2026')

    def test_every_syllabus_choice_is_real_or_says_it_is_not_covered(self):
        choices = self.client.get('/api/catalog/syllabus-choices').json()
        self.assertEqual(len({c['id'] for c in choices}), len(choices))
        self.assertEqual({c['program'] for c in choices}, {'BSN', 'CS', 'MDCAT', 'FSC'})
        for choice in choices:
            with self.subTest(choice['id']):
                self.assertTrue(choice['note'])
                if choice['curriculum_id']:
                    response = self.client.get('/api/catalog/subjects', params={'track_id': choice['track_id'], 'university_preset': choice['curriculum_id']})
                    self.assertEqual(response.status_code, 200, response.text)
                    self.assertEqual({s['curriculum_id'] for s in response.json()}, {choice['curriculum_id']})
                else:
                    self.assertEqual(choice['status'], 'not_covered')
        annual = next(c for c in choices if c['id'] == 'bsn-uhs-annual')
        self.assertIsNone(annual['curriculum_id'])

    def test_bsn_hub_separates_policy_from_paper_rules_and_scopes_courses(self):
        response = self.client.get('/api/mcq/bsn-preparation')
        self.assertEqual(response.status_code, 200, response.text)
        data = response.json()
        self.assertEqual(data['policy']['status'], 'general_policy_confirmed')
        self.assertFalse(data['policy']['bsn_paper_blueprint_verified'])
        self.assertIsNone(data['policy']['question_count'])
        self.assertIsNone(data['policy']['negative_marking'])
        self.assertFalse(data['full_official_mock_available'])
        self.assertEqual({c['semester'] for c in data['courses']}, set(range(1, 9)))
        with self.sessions() as db:
            for c in data['courses']:
                s = db.get(Subject, c['id'])
                self.assertEqual(s.curriculum_id, 'UHS_BSN_COMPASS_2025')
                self.assertEqual(s.track_id, 6)
        self.assertNotIn('correct_option', response.text)

    def test_bsn_inventory_hides_drafts_and_deduplicates_stems(self):
        from app.services.bsn_preparation import bsn_preparation
        with self.sessions() as db:
            s = db.query(Subject).filter_by(track_id=6, canonical_key='anatomy').one()
            q = db.query(MCQQuestion).filter_by(subject_id=s.id, publication_status='published').first()
            count = next(c['available_unique_mcqs'] for c in bsn_preparation(db, self.user)['courses'] if c['id']==s.id)
            for stem, state in [('  '+q.stem.upper()+'  ', 'published'), ('Hidden draft sentinel', 'review_required')]:
                db.add(MCQQuestion(subject_id=s.id, unit_id=q.unit_id, stem=stem,
                    option_a='A',option_b='B',option_c='C',option_d='D',correct_option='A',
                    explanation='Fixture',source_url='https://example.com',publication_status=state))
            db.flush()
            self.assertEqual(next(c['available_unique_mcqs'] for c in bsn_preparation(db, self.user)['courses'] if c['id']==s.id),count)

    def test_board_framework_version_and_nursing_project_do_not_mix(self):
        from app.services.board_sources import FRAMEWORKS
        from app.seeds.reviewed_content import get_pack
        self.assertIn('2024New',FRAMEWORKS['hssc-2-physics'])
        self.assertNotIn('2025/Assessment',FRAMEWORKS['ssc-2-chemistry'])
        with self.sessions() as db:
            subject=db.query(Subject).filter_by(track_id=6,canonical_key='capstone').one()
            source,lessons=get_pack(subject)
            self.assertIn('uhs.edu.pk',source)
            self.assertTrue(any('Research questions' in l[0] for l in lessons))

    def test_ai_does_not_award_marks_for_gibberish_or_invent_papers(self):
        from app.services.ai_engine import AcademicAIEngine
        engine=AcademicAIEngine();engine.api_key=''
        grade=engine.grade_seq('Explain osmosis','diagram patient formula '*100)
        self.assertIsNone(grade['score_awarded'])
        self.assertIsNone(grade['percentage'])
        result=engine.explain_topic('heart database topic')
        self.assertEqual(result['provider_status'], 'lesson_required')
        self.assertFalse(result['generated'])
        self.assertIn('Choose a published lesson', result['explanation_markdown'])
        handout=engine.convert_handout('My notes','A provided paragraph.')
        self.assertEqual(handout['generated_mcqs'],[])
        self.assertNotIn('official',handout['easy_english_summary'].lower())

    def test_catalog_progress_is_personalized_and_invalidated(self):
        from app.security import get_optional_student
        app.dependency_overrides[get_optional_student] = lambda: self.user
        courses=self.client.get('/api/catalog/subjects',params={'track_id':7}).json()
        course=next(s for s in courses if s['code']=='CC-112')
        uid=course['units'][0]['id']
        self.assertFalse(course['units'][0]['is_completed'])
        self.assertEqual(self.client.post('/api/study/progress',json={'unit_id':uid,'completed':True}).status_code,200)
        refreshed=self.client.get('/api/catalog/subjects',params={'track_id':7}).json()
        self.assertTrue(next(s for s in refreshed if s['code']=='CC-112')['units'][0]['is_completed'])
        app.dependency_overrides[get_optional_student] = lambda: User(id=998,phone_number='different',full_name='Different',role='student')
        other=self.client.get('/api/catalog/subjects',params={'track_id':7}).json()
        self.assertFalse(next(s for s in other if s['code']=='CC-112')['units'][0]['is_completed'])


if __name__ == '__main__':
    unittest.main()
