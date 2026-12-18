"""BSN MCQ-bank validator profile (bsn-mcq-bank-v1). In-memory fixtures only."""
import copy
import json
import unittest
from pathlib import Path

from sqlalchemy import create_engine
from sqlalchemy.orm import Session

from app.database import Base
from app.models import AcademicCategory, ProgramTrack, Subject, User, MCQQuestion, StudyUnit
from app.services.study_pack_import import import_draft_pack
from validate_study_pack import validate, normalize_stem, load_unit_catalog

ROOT = Path(__file__).resolve().parents[1]
PILOT = ROOT / 'docs/content-intake/2026-12-18/bsn-LOCAL-UHS-007/pack/bundle.json'
CATALOG = {
    'LOCAL-UHS-900': {'subject_id': 1, 'official_units': {1: 'Unit one', 2: 'Unit two'},
                      'live_units': {10: {'title': 'Live one', 'publication_status': 'published'},
                                     11: {'title': 'Draft lesson', 'publication_status': 'review_required'}}},
    'LOCAL-UHS-901': {'subject_id': 2, 'official_units': {1: 'Other'},
                      'live_units': {20: {'title': 'Other live', 'publication_status': 'published'}}},
}


def mcq(qid, oid, stem, level='application', key='A'):
    return dict(id=qid, outcome_ids=[oid], stem=stem, option_a='Alpha choice', option_b='Beta choice',
                option_c='Gamma choice', option_d='Delta choice', correct_option=key,
                explanation='A (correct): reason. B, C, D (incorrect): reasons.',
                option_explanations={k: f'Why {k}' for k in 'ABCD'}, difficulty='Medium',
                cognitive_level=level, source_ids=['S3'])


def pack():
    lessons, outcomes, planned = [], [], []
    for seq, live in ((1, 10), (2, None)):
        lid, oid = f'L{seq:02}', f'O{seq:02}'
        qs = [mcq(f'{lid}-Q{i}', oid, f'Unit {seq} question number {i}?', 'recall' if i == 1 else 'application',
                  'ABC'[i % 3]) for i in range(1, 4)]
        lessons.append(dict(schema_version='prepvault-content-v1', curriculum_id='UHS_BSN_COMPASS_2025',
                            course_code='LOCAL-UHS-900', lesson_id=lid, unit_number=seq, title=f'Unit {seq}',
                            official_unit=dict(sequence=seq, title=f"Unit {'one' if seq == 1 else 'two'}", page=1),
                            live_unit_id=live, **({'live_unit_fit': 'full'} if live else {}),
                            outcome_ids=[oid], notes_markdown='n', practice_markdown='p', cheat_sheet_markdown='c',
                            flashcards=[], exercises=[], mcqs=qs, sources=[],
                            unresolved_items=[] if live else ['missing_live_lesson'],
                            publication_status='review_required'))
        outcomes.append(dict(id=oid, lesson_ids=[lid], assessment_ids=[q['id'] for q in qs]))
        planned.append(dict(id=lid, title=f'Unit {seq}'))
    manifest = dict(schema_version='prepvault-content-v1', curriculum_id='UHS_BSN_COMPASS_2025',
                    course_code='LOCAL-UHS-900', course_name='Fixture course', bank_profile='bsn-mcq-bank-v1',
                    bank_targets=dict(min_per_unit=3, max_per_unit=5, min_higher_order_share=0.4),
                    sources=[dict(id='S3', url='https://example.invalid/syllabus', title='Syllabus')],
                    outcomes=outcomes, planned_lessons=planned)
    return manifest, lessons


class BsnMcqBankTests(unittest.TestCase):
    def setUp(self):
        self.m, self.l = pack()

    def errors(self):
        return validate(self.m, self.l, CATALOG)['errors']

    def assertRejected(self, fragment):
        errs = self.errors()
        self.assertTrue(any(fragment in e for e in errs), errs)

    def test_valid_pack_passes_with_report(self):
        r = validate(self.m, self.l, CATALOG)
        self.assertTrue(r['structurally_valid'], r['errors'])
        self.assertFalse(r['publication_approved'])
        self.assertEqual(r['bank_report']['official_units_missing'], [])
        self.assertEqual([u['mcqs'] for u in r['bank_report']['units']], [3, 3])

    def test_official_unit_must_belong_to_course(self):
        self.l[1]['official_unit'] = dict(sequence=7, title='Unit seven')
        self.assertRejected('is not a unit of this course')

    def test_official_unit_title_must_match(self):
        self.l[0]['official_unit']['title'] = 'Renamed'
        self.assertRejected('title does not match')

    def test_live_unit_from_another_course_rejected(self):
        self.l[0]['live_unit_id'] = 20
        self.assertRejected('does not belong to this course')

    def test_unpublished_live_unit_rejected(self):
        self.l[0]['live_unit_id'] = 11
        self.assertRejected('is not published')

    def test_missing_live_lesson_needs_flag(self):
        self.l[1]['unresolved_items'] = []
        self.assertRejected('missing_live_lesson')

    def test_every_option_needs_explanation(self):
        del self.l[0]['mcqs'][0]['option_explanations']['C']
        self.assertRejected('separate explanation')

    def test_labels_restricted(self):
        self.l[0]['mcqs'][0]['difficulty'] = 'Moderate'
        self.l[0]['mcqs'][1]['cognitive_level'] = 'reasoning'
        self.assertRejected('difficulty must be')
        self.assertRejected('cognitive_level must be')

    def test_normalized_duplicate_stem_rejected(self):
        self.l[1]['mcqs'][0]['stem'] = '  UNIT 1 question, number 1 '
        self.assertRejected('duplicate question stem')
        self.assertEqual(normalize_stem('A  b, C?'), normalize_stem('a b c'))

    def test_higher_order_share_enforced(self):
        for q in self.l[0]['mcqs']:
            q['cognitive_level'] = 'recall'
        self.assertRejected('application/analysis share')

    def test_unit_count_target_enforced(self):
        q = self.l[0]['mcqs'].pop()
        self.m['outcomes'][0]['assessment_ids'].remove(q['id'])
        self.assertRejected('target is 3-5')

    def test_all_of_the_above_rejected(self):
        self.l[0]['mcqs'][0]['option_d'] = 'All of the above'
        self.assertRejected('all/none/both')

    def test_unknown_profile_and_missing_catalog_course(self):
        self.m['course_code'] = 'LOCAL-UHS-999'
        for l in self.l:
            l['course_code'] = 'LOCAL-UHS-999'
        self.assertRejected('not in unit catalog')
        m = copy.deepcopy(self.m)
        m['bank_profile'] = 'other'
        self.assertIn('Unknown bank_profile other', validate(m, self.l, CATALOG)['errors'])

    def test_non_bank_packs_unchanged(self):
        m = copy.deepcopy(self.m)
        del m['bank_profile']
        self.assertNotIn('bank_report', validate(m, self.l, CATALOG))

    def test_import_keeps_bank_metadata_as_draft(self):
        engine = create_engine('sqlite://')
        Base.metadata.create_all(engine)
        db = Session(engine)
        try:
            self.m['sources'][0]['id'] = 'S3'
            db.add(AcademicCategory(id=1, name='T', slug='t'))
            db.add(ProgramTrack(id=1, category_id=1, title='T', slug='t'))
            db.add(User(id=1, phone_number='fixture', full_name='Fixture', hashed_password='x', role='admin'))
            db.add(Subject(id=1, track_id=1, curriculum_id='UHS_BSN_COMPASS_2025', code='LOCAL-UHS-900', name='F'))
            db.commit()
            import validate_study_pack as v
            original = v.load_unit_catalog
            v.load_unit_catalog = lambda *a: CATALOG
            try:
                import_draft_pack(db, 1, 1, {'manifest': self.m, 'lessons': self.l})
            finally:
                v.load_unit_catalog = original
            db.commit()
            rows = db.query(MCQQuestion).all()
            self.assertEqual(len(rows), 6)
            note = json.loads(rows[0].quality_note)
            self.assertIn(note['cognitive_level'], ('recall', 'application'))
            self.assertEqual(sorted(note['option_explanations']), list('ABCD'))
            self.assertTrue(all(r.publication_status == 'review_required' for r in rows))
            unit_note = json.loads(db.query(StudyUnit).filter_by(unit_number=1).one().quality_note)
            self.assertEqual(unit_note['live_unit_id'], 10)
        finally:
            db.close()
            engine.dispose()

    @unittest.skipUnless(PILOT.exists(), 'pilot pack not assembled')
    def test_pilot_pack_validates_against_inventory(self):
        bundle = json.loads(PILOT.read_text(encoding='utf-8'))
        r = validate(bundle['manifest'], bundle['lessons'], load_unit_catalog())
        self.assertTrue(r['structurally_valid'], r['errors'][:5])
        self.assertTrue(all(30 <= u['mcqs'] <= 50 for u in r['bank_report']['units']))
        self.assertEqual(r['bank_report']['official_units_missing'], [])
        self.assertTrue(all(l['publication_status'] == 'review_required' for l in bundle['lessons']))


if __name__ == '__main__':
    unittest.main()
