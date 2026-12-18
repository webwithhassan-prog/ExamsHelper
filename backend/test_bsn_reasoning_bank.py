import unittest
from collections import Counter
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from app.database import Base
from app.models import AcademicCategory, ProgramTrack, Subject, StudyUnit, MCQQuestion
from app.seeds.bsn_reasoning_bank import BANK, SECTIONS, seed_bsn_reasoning_bank, explanation
from app.services.content_quality import validate_publication


class BsnReasoningTests(unittest.TestCase):
    def setUp(self):
        self.engine=create_engine('sqlite://')
        Base.metadata.create_all(self.engine)
        self.db=sessionmaker(bind=self.engine)()
        self.db.add(AcademicCategory(id=1,name='Fixture',slug='fixture'))
        self.db.add(ProgramTrack(id=6,category_id=1,title='BSN',slug='bsn'))
        for i,(key,(title,source,_)) in enumerate(SECTIONS.items(),1):
            s=Subject(id=i,track_id=6,curriculum_id='UHS_BSN_COMPASS_2025',code=str(i),
                canonical_key=key,name=key,publication_status='published')
            self.db.add(s)
            self.db.add(StudyUnit(subject_id=i,title=title,unit_number=1,notes_markdown='Keep original',
                past_papers_markdown='Original practice',cheat_sheet_markdown='Recall',viva_flashcards_json='[]',
                publication_status='published',source_url=source,is_free_preview=True))
        self.db.flush()

    def tearDown(self):
        self.db.close()
        self.engine.dispose()

    def test_unique_stems_complete_option_feedback_and_balanced_keys(self):
        self.assertEqual(len(BANK),60)
        self.assertEqual(len({r['id'] for r in BANK}),60)
        self.assertEqual(len({r['stem'].casefold() for r in BANK}),60)
        self.assertEqual(set(Counter(r['section'] for r in BANK).values()),{5})
        self.assertEqual(set(r['correct_option'] for r in BANK),set('ABCD'))
        for row in BANK:
            self.assertEqual(len(set(row['options'])),4)
            self.assertEqual(len(row['option_explanations']),4)
            self.assertTrue(all(row['option_explanations']))
            text=explanation(row)
            for letter in 'ABCD': self.assertIn(letter+' — ',text)
            self.assertEqual(text.count('— Correct:'),1)

    def test_import_preserves_lessons_and_does_not_publish_clinical_cases(self):
        result=seed_bsn_reasoning_bank(self.db)
        self.assertEqual(result,{'published_added':35,'drafts_added':25,'skipped_missing_lesson':[]})
        validate_publication(self.db)
        for unit in self.db.query(StudyUnit): self.assertEqual(unit.notes_markdown,'Keep original')
        for question in self.db.query(MCQQuestion):
            s=self.db.get(Subject,question.subject_id)
            self.assertEqual(question.publication_status,'review_required' if SECTIONS[s.canonical_key][2] else 'published')
        q=self.db.query(MCQQuestion).first()
        q.explanation='Later expert correction'
        self.db.flush()
        self.assertEqual(seed_bsn_reasoning_bank(self.db)['published_added'],0)
        self.assertEqual(self.db.query(MCQQuestion).count(),60)
        self.assertEqual(q.explanation,'Later expert correction')

    def test_missing_or_unpublished_lesson_is_not_bypassed(self):
        self.db.query(StudyUnit).filter_by(subject_id=1).update({'publication_status':'review_required'})
        self.db.flush()
        result=seed_bsn_reasoning_bank(self.db)
        self.assertEqual(len(result['skipped_missing_lesson']),5)
        self.assertEqual(self.db.query(MCQQuestion).filter_by(subject_id=1).count(),0)

    def test_numeric_answer_keys_match_independent_calculations(self):
        answers={r['id']:r['options']['ABCD'.index(r['correct_option'])] for r in BANK}
        self.assertEqual(answers['epidemiology-01'],f'{12/240*100:g}%')
        self.assertEqual(answers['epidemiology-02'],f'{18/300*100:g}%')
        self.assertEqual(answers['epidemiology-04'],f'{9/450*100:g} events per 100 person-years')
        self.assertEqual(answers['nutrition-05'],f'{120/40*100:g} mg')
        self.assertEqual(answers['pharmacology-1-03'],f'{0.25*1000:g} mg')
        self.assertEqual(answers['reasoning-2-01'],f'{(25-15)/25*100:g}%')


if __name__=='__main__': unittest.main()
