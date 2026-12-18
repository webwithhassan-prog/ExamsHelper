import unittest
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from app.database import Base
from app.models import AcademicCategory, ProgramTrack, Subject, StudyUnit, MCQQuestion
from app.services.curriculum_registry import CURRICULA
from app.seeds.depth_expansion import LESSONS, seed_depth_expansion
from app.services.content_quality import validate_publication


class DepthExpansionTests(unittest.TestCase):
    def setUp(self):
        self.engine = create_engine('sqlite://')
        Base.metadata.create_all(self.engine)
        self.db = sessionmaker(bind=self.engine)()
        self.db.add(AcademicCategory(id=1, name='Test', slug='test'))
        for track in range(1, 9):
            self.db.add(ProgramTrack(id=track, category_id=1, title=str(track), slug=str(track)))
        for version, scheme in CURRICULA.items():
            for course in scheme['courses']:
                self.db.add(Subject(track_id=scheme['track_id'], curriculum_id=version,
                    code=course['code'], canonical_key=course['key'], name=course['name'],
                    publication_status='published'))
        self.db.flush()

    def tearDown(self):
        self.db.close()
        self.engine.dispose()

    def test_every_listed_track_receives_mapped_additions(self):
        seed_depth_expansion(self.db)
        for track in range(1, 9):
            count = self.db.query(StudyUnit).join(Subject).filter(Subject.track_id == track).count()
            self.assertGreater(count, 0, track)
        validate_publication(self.db)

    def test_second_run_preserves_editorial_changes_and_ids(self):
        first = seed_depth_expansion(self.db)
        self.assertGreater(first['units_added'], 0)
        unit = self.db.query(StudyUnit).first()
        unit.notes_markdown = 'Independent editorial revision'
        ident = unit.id
        self.db.flush()
        self.assertEqual(seed_depth_expansion(self.db)['units_added'], 0)
        self.assertEqual(self.db.get(StudyUnit, ident).notes_markdown, 'Independent editorial revision')

    def test_clinical_cases_and_their_questions_are_not_public(self):
        result = seed_depth_expansion(self.db)
        self.assertGreater(result['draft_units_added'], 0)
        draft_titles = {row['lesson'][0] for row in LESSONS if row['clinical']}
        for unit in self.db.query(StudyUnit).filter(StudyUnit.title.in_(draft_titles)):
            self.assertEqual(unit.publication_status, 'review_required')
            for question in self.db.query(MCQQuestion).filter_by(unit_id=unit.id):
                self.assertEqual(question.publication_status, 'review_required')

    def test_no_keyword_or_unpublished_subject_injection(self):
        self.db.add(Subject(track_id=7, name='Database Nursing Biology', code='UNRELATED',
            canonical_key='unrelated', curriculum_id='LOCAL', publication_status='published'))
        self.db.add(Subject(track_id=7, name='Hidden', code='HIDDEN', canonical_key='databases',
            curriculum_id='LOCAL', publication_status='review_required'))
        self.db.add(Subject(track_id=7, name='Wrong curriculum', code='WRONG', canonical_key='databases',
            curriculum_id='LOCAL', publication_status='published'))
        self.db.flush()
        seed_depth_expansion(self.db)
        for code in ('UNRELATED', 'HIDDEN', 'WRONG'):
            subject = self.db.query(Subject).filter_by(code=code).one()
            self.assertEqual(self.db.query(StudyUnit).filter_by(subject_id=subject.id).count(), 0)

    def test_mappings_and_assessments_are_well_formed(self):
        keys = {c['key'] for v in CURRICULA.values() for c in v['courses']}
        titles = set()
        for entry in LESSONS:
            row = entry['lesson']
            self.assertTrue(set(entry['keys']) <= keys)
            self.assertNotIn(row[0], titles)
            titles.add(row[0])
            self.assertEqual(len(set(row[7])), 4)
            self.assertIn(row[8], 'ABCD')
            self.assertTrue(all(row[i] for i in range(7)))
            self.assertIn('Rubric /10', row[5])

    def test_foundations_preserve_existing_content_and_publication(self):
        from app.seeds.foundation_layers import seed_foundation_layers, MARKER
        seed_depth_expansion(self.db)
        original = {u.id: (u.notes_markdown, u.publication_status) for u in self.db.query(StudyUnit)}
        result = seed_foundation_layers(self.db)
        self.assertEqual(result['lessons_enriched'], len(original))
        self.assertEqual(result['questions_added'], len(original))
        import json
        for unit in self.db.query(StudyUnit):
            old, status = original[unit.id]
            self.assertIn(old.partition('\n')[2], unit.notes_markdown)
            self.assertIn(MARKER, unit.notes_markdown)
            self.assertEqual(unit.publication_status, status)
            self.assertEqual(len(json.loads(unit.viva_flashcards_json)), 5)
            for q in self.db.query(MCQQuestion).filter_by(unit_id=unit.id):
                self.assertEqual(q.publication_status, status)
        validate_publication(self.db)
        self.assertEqual(seed_foundation_layers(self.db)['lessons_enriched'], 0)

    def test_foundations_do_not_replace_unrecognized_editorial_cards(self):
        from app.seeds.foundation_layers import seed_foundation_layers
        seed_depth_expansion(self.db)
        unit = self.db.query(StudyUnit).first()
        old_notes = unit.notes_markdown
        unit.viva_flashcards_json = '{"editorial":"custom format"}'
        self.db.flush()
        self.assertEqual(seed_foundation_layers(self.db)['skipped_unparseable_cards'], 1)
        self.assertEqual(unit.notes_markdown, old_notes)
        self.assertEqual(unit.viva_flashcards_json, '{"editorial":"custom format"}')

    def test_every_workshop_has_distinct_foundation_checks(self):
        from app.seeds.foundation_layers import FOUNDATIONS
        self.assertEqual(set(FOUNDATIONS), {entry['lesson'][0] for entry in LESSONS})
        for row in FOUNDATIONS.values():
            self.assertEqual(len(row['checks']), 3)
            self.assertEqual(len({q for q,a in row['checks']}), 3)
            self.assertEqual(len(set(row['choices'])), 4)
            self.assertTrue(all(q and a for q,a in row['checks']))


if __name__ == '__main__':
    unittest.main()
