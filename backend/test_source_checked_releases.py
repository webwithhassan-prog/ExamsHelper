"""Release gate: only source-checked, low-risk nursing content reaches students."""
import copy
import json
import os
import unittest
from pathlib import Path
from sqlalchemy import create_engine, text
from sqlalchemy.orm import Session
from app.content_migrations import migrate_content_schema
from app.database import Base
from app.models import AcademicCategory, ProgramTrack, Subject, StudyUnit, MCQQuestion, REVIEW_LABELS
from app.seeds.source_checked_releases import RELEASES, apply_release, explanation
from app.services.content_quality import quarantine_legacy, validate_publication

CHECK = [{'source_id': 'S1', 'locator': 'Section 1'}]


def item(number, **extra):
    return dict(id=f'T-U01-Q{number:03}', stem=f'Why does a nurse wash hands, case {number}?',
                options=dict(A='To remove germs', B='To warm the skin', C='To save time', D='To dry the skin'), correct_option='A',
                option_explanations=dict(A='Correct. Washing removes germs.', B='Wrong. Warmth is not the aim.', C='It takes time.', D='Washing wets the skin.'),
                difficulty='Easy', checks=CHECK, **extra)


def release(items):
    return dict(format='source-checked-release-v1', curriculum_id='UHS_BSN_COMPASS_2025', course_code='T-1', syllabus_source='S3',
                sources=dict(S1=dict(title='Open source', url='https://example.org/a', opened_on='2026-12-20', licence='CC BY 4.0'),
                             S2=dict(title='Never opened', url='https://example.org/b', opened_on=None),
                             S3=dict(title='Syllabus', url='https://example.org/s', opened_on='2026-12-20')),
                units=[dict(sequence=1, title='Clean hands', mcqs=items,
                            lesson=dict(notes_markdown='# Clean hands\n\nWash your hands.', practice_markdown='Show the steps.',
                                        cheat_sheet_markdown='Wash first.', flashcards=[{'q': 'Why wash?', 'a': 'To remove germs'}], checks=CHECK))])


class SourceCheckedReleaseTests(unittest.TestCase):
    def setUp(self):
        self.engine = create_engine('sqlite://')
        Base.metadata.create_all(self.engine)
        self.db = Session(self.engine)
        self.db.add_all([AcademicCategory(id=1, name='T', slug='t'), ProgramTrack(id=6, category_id=1, title='BSN', slug='bsn'),
                         Subject(id=1, track_id=6, curriculum_id='UHS_BSN_COMPASS_2025', code='T-1', name='Test', publication_status='published')])
        self.db.commit()

    def tearDown(self):
        self.db.close()
        self.engine.dispose()

    def published(self):
        return {q.release_key.split(':')[-1] for q in self.db.query(MCQQuestion).filter_by(publication_status='published')}

    def test_publishes_with_label_and_passes_publication_check(self):
        self.assertEqual(apply_release(self.db, release([item(1)]))['mcqs_published'], 1)
        validate_publication(self.db)
        label = 'Checked against sources, not yet reviewed by a nursing educator'
        self.assertEqual(REVIEW_LABELS['source_checked'], label)
        self.assertEqual({self.db.query(MCQQuestion).one().review_label, self.db.query(StudyUnit).one().review_label}, {label})

    def test_only_the_first_three_units_are_free(self):
        data = release([item(1)])
        first = data['units'][0]
        data['units'] = [dict(copy.deepcopy(first), sequence=n, title=f'Unit {n}', mcqs=[item(n)]) for n in range(1, 6)]
        apply_release(self.db, data)
        self.db.query(StudyUnit).update({'is_free_preview': False})
        apply_release(self.db, data)
        rows = self.db.query(StudyUnit).filter(StudyUnit.release_key.isnot(None)).order_by(StudyUnit.unit_number)
        self.assertEqual([u.is_free_preview for u in rows], [True, True, True, False, False])

    def test_unsafe_or_unchecked_items_stay_hidden(self):
        unopened, unchecked, dose, emergency, flagged, held = (item(n) for n in range(2, 8))
        unopened['checks'] = [{'source_id': 'S2', 'locator': 'p. 1'}]
        unchecked['checks'] = []
        dose['stem'] = 'How many tablets make a dose of 500 mg?'
        emergency['stem'] = 'A patient is unconscious. What comes first?'
        flagged['open_flags'] = ['verify_fact: date']
        held['hold'] = 'ward policy differs'
        result = apply_release(self.db, release([item(1), unopened, unchecked, dose, emergency, flagged, held]))
        self.assertEqual(self.published(), {'T-U01-Q001'})
        self.assertEqual(len(result['held']), 6)

    def test_unsafe_lesson_hides_its_questions(self):
        data = release([item(1)])
        data['units'][0]['lesson']['notes_markdown'] += ' Give 5 mg now.'
        apply_release(self.db, data)
        self.assertEqual((self.db.query(StudyUnit).count(), self.published()), (0, set()))

    def test_repeat_updates_in_place_and_withdrawn_items_are_hidden(self):
        data = release([item(1), item(2)])
        apply_release(self.db, data)
        ids = {q.release_key: q.id for q in self.db.query(MCQQuestion)}
        data = copy.deepcopy(data)
        data['units'][0]['mcqs'][0]['options']['B'] = 'To make the skin warm'
        data['units'][0]['mcqs'][1]['hold'] = 'reported by a student'
        apply_release(self.db, data)
        self.assertEqual({q.release_key: q.id for q in self.db.query(MCQQuestion)}, ids)
        self.assertEqual(self.published(), {'T-U01-Q001'})
        self.assertEqual(self.db.query(MCQQuestion).filter_by(publication_status='published').one().option_b, 'To make the skin warm')
        quarantine_legacy(self.db)
        self.assertEqual({q.quality_note for q in self.db.query(MCQQuestion).filter_by(publication_status='review_required')},
                         {'Hidden by the current content release.'})

    def test_lessons_take_printed_numbers_and_older_lessons_move_after_them(self):
        for number in (1, 2, 15):
            self.db.add(StudyUnit(id=100 + number, subject_id=1, unit_number=number, title=f'Old {number}', notes_markdown='x', past_papers_markdown='x', cheat_sheet_markdown='x', viva_flashcards_json='[]',
                                  publication_status='published'))
        self.db.commit()
        data = release([item(1)])
        data['unit_count'] = 11
        for _ in range(2):
            apply_release(self.db, data)
            self.assertEqual([(u.title, u.unit_number) for u in self.db.query(StudyUnit).order_by(StudyUnit.unit_number)],
                             [('Clean hands', 1), ('Old 15', 15), ('Old 1', 16), ('Old 2', 17)])
        self.assertEqual(self.db.get(StudyUnit, 101).title, 'Old 1')

    def test_explanations_have_one_clear_verdict(self):
        self.assertEqual(explanation(item(1)).splitlines()[:2], ['A (correct): Washing removes germs.', 'B (incorrect): Warmth is not the aim.'])

    def test_migration_adds_columns_to_an_old_database(self):
        with self.engine.begin() as c:
            for table in ('subjects', 'study_units', 'mcq_questions'):
                c.execute(text(f'DROP INDEX IF EXISTS ix_{table}_release_key'))
                c.execute(text(f'ALTER TABLE {table} DROP COLUMN release_key'))
                c.execute(text(f'ALTER TABLE {table} DROP COLUMN review_status'))
        migrate_content_schema(self.engine)
        migrate_content_schema(self.engine)
        apply_release(self.db, release([item(1)]))
        self.assertEqual(self.published(), {'T-U01-Q001'})


class ShippedReleaseTests(unittest.TestCase):
    """Every release file in the repo must publish cleanly, twice, with a lesson and 30 or more questions in each unit."""
    MIN_QUESTIONS = 30

    def test_every_release_file_publishes(self):
        for path in sorted(Path(os.getenv('RELEASE_FOLDER', RELEASES)).glob('*.json')):
            data = json.loads(path.read_text(encoding='utf-8'))
            with self.subTest(path.name):
                engine = create_engine('sqlite://')
                Base.metadata.create_all(engine)
                with Session(engine) as db:
                    db.add_all([AcademicCategory(id=1, name='T', slug='t'), ProgramTrack(id=6, category_id=1, title='BSN', slug='bsn'),
                                Subject(id=1, track_id=6, curriculum_id=data['curriculum_id'], code=data['course_code'], name='Test', publication_status='published')])
                    db.commit()
                    first, second = apply_release(db, data), apply_release(db, data)
                    self.assertEqual(first, second)
                    validate_publication(db)
                    self.assertEqual(first['lessons_published'], len(data['units']))
                    for unit in db.query(StudyUnit):
                        count = db.query(MCQQuestion).filter_by(unit_id=unit.id, publication_status='published').count()
                        self.assertGreaterEqual(count, self.MIN_QUESTIONS, unit.title)
                engine.dispose()


if __name__ == '__main__':
    unittest.main()
