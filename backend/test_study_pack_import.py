import copy
import json
import unittest
from pathlib import Path
from sqlalchemy import create_engine
from sqlalchemy.orm import Session
from app.database import Base
from app.models import AcademicCategory, ProgramTrack, Subject, User, StudyUnit, MCQQuestion, OutcomeManifest
from app.services.study_pack_import import import_draft_pack
from validate_study_pack import validate

BUNDLE=Path(__file__).resolve().parents[1]/'docs/content-intake/2026-11-25/review-bundle/bundle.json'
class StudyPackImportTests(unittest.TestCase):
 def setUp(self):
  self.bundle=json.loads(BUNDLE.read_text(encoding='utf-8'))
  self.engine=create_engine('sqlite://')
  Base.metadata.create_all(self.engine)
  self.db=Session(self.engine)
  self.db.add(AcademicCategory(id=1,name='Tests',slug='tests'))
  self.db.add(ProgramTrack(id=1,category_id=1,title='MDCAT',slug='MDCAT'))
  self.db.add(User(id=1,phone_number='fixture',full_name='Fixture',hashed_password='not-a-login',role='admin'))
  self.db.add(Subject(id=1,track_id=1,curriculum_id='PMDC_MDCAT_2026',code='LOCAL-MDCAT-BIO',name='Biology'))
  self.db.commit()
 def tearDown(self):self.db.close();self.engine.dispose()
 def test_import_is_draft_mapped_and_hidden(self):
  r=import_draft_pack(self.db,1,1,self.bundle);self.db.commit()
  self.assertEqual(len(r['unit_ids']),16)
  self.assertEqual(self.db.query(MCQQuestion).count(),413)
  self.assertTrue(all(q.unit_id for q in self.db.query(MCQQuestion)))
  payload=json.loads(self.db.get(OutcomeManifest,1).payload_json)
  self.assertTrue(all(o['unit_ids'] and o['question_ids'] for o in payload['outcomes']))
  self.db.info['public_content']=True
  self.assertEqual(self.db.query(StudyUnit).count(),0)
  self.assertEqual(self.db.query(MCQQuestion).count(),0)
 def test_wrong_curriculum_leaves_no_rows(self):
  self.db.get(Subject,1).curriculum_id='PMDC_MDCAT_2025';self.db.commit()
  with self.assertRaises(ValueError):import_draft_pack(self.db,1,1,self.bundle)
  self.assertEqual(self.db.query(StudyUnit).count(),0)
 def test_repeat_and_published_target_rejected(self):
  import_draft_pack(self.db,1,1,self.bundle);self.db.commit()
  with self.assertRaises(ValueError):import_draft_pack(self.db,1,1,self.bundle)
  self.assertEqual(self.db.query(StudyUnit).count(),16)
  self.db.get(Subject,1).publication_status='published';self.db.commit()
  with self.assertRaises(ValueError):import_draft_pack(self.db,1,1,self.bundle)
 def test_invalid_bank_rejected_before_writes(self):
  self.bundle['lessons'][0]['mcqs'][0]['correct_option']='E'
  with self.assertRaises(ValueError):import_draft_pack(self.db,1,1,self.bundle)
  self.assertEqual(self.db.query(StudyUnit).count(),0)
 def test_missing_reverse_mapping_and_empty_cards_rejected(self):
  m=copy.deepcopy(self.bundle['manifest']);m['outcomes'][0]['assessment_ids']=[]
  self.assertFalse(validate(m,self.bundle['lessons'])['structurally_valid'])
  self.bundle['lessons'][0]['flashcards'][0]['a']=''
  self.assertFalse(validate(self.bundle['manifest'],self.bundle['lessons'])['structurally_valid'])
 def test_urdu_and_symbol_only_differences_are_not_duplicates(self):
  q=self.bundle['lessons'][0]['mcqs']
  for i,stem in enumerate(['نبض کیا ہے؟','بخار کیا ہے؟','Solve x + 1','Solve x - 1']):q[i]['stem']=stem
  self.assertEqual(validate(self.bundle['manifest'],self.bundle['lessons'])['errors'],[])
 def test_non_admin_rejected(self):
  self.db.get(User,1).role='student';self.db.commit()
  with self.assertRaises(ValueError):import_draft_pack(self.db,1,1,self.bundle)
if __name__=='__main__':unittest.main()
