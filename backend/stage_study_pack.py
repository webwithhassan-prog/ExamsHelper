"""Create a NEW isolated SQLite review database; never use app DATABASE_URL.

python stage_study_pack.py BUNDLE.json OUTPUT.sqlite
The output must not already exist. No student data is copied or modified.
"""
import json
import sys
from pathlib import Path
from sqlalchemy import create_engine
from sqlalchemy.orm import Session
from app.database import Base
from app.models import AcademicCategory, ProgramTrack, Subject, User
from app.services.study_pack_import import import_draft_pack

def stage(bundle_path, output):
    bundle=json.loads(Path(bundle_path).read_text(encoding='utf-8'))
    output=Path(output).resolve()
    if output.suffix != '.sqlite':raise ValueError('Use a new .sqlite review database')
    # Exclusive creation also prevents accidental overwrite of an existing DB.
    with output.open('xb'):pass
    engine=create_engine('sqlite:///'+output.as_posix())
    try:
        Base.metadata.create_all(engine)
        with Session(engine) as db, db.begin():
            db.add(AcademicCategory(id=1,name='Isolated review',slug='isolated-review'))
            db.add(ProgramTrack(id=1,category_id=1,title='Isolated review track',slug='isolated-review-track'))
            db.add(User(id=1,phone_number='no-login-review-fixture',full_name='Import fixture (not an academic reviewer)',hashed_password='!disabled',role='admin'))
            m=bundle['manifest']
            db.add(Subject(id=1,track_id=1,curriculum_id=m['curriculum_id'],code=m['course_code'],name=m.get('course_name','Course')+' (isolated review)',publication_status='review_required'))
            db.flush()
            result=import_draft_pack(db,1,1,bundle)
        return {k:v for k,v in result.items() if k not in ('unit_ids','question_ids')}
    finally:engine.dispose()

if __name__=='__main__':
    if len(sys.argv)!=3:raise SystemExit(__doc__)
    print(json.dumps(stage(sys.argv[1],sys.argv[2]),indent=2))
