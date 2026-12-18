"""Preview or apply additive lessons to the configured local SQLite app database.

python expand_study_depth.py --apply
Creates a consistent SQLite backup before writing. No existing lessons are edited.
"""
import argparse
import json
import sqlite3
from datetime import datetime, timezone
from pathlib import Path
from app.database import engine, SessionLocal
from app.models import ProgramTrack, Subject, StudyUnit, MCQQuestion
from app.services.curriculum_registry import CURRICULA
from app.services.content_quality import validate_publication
from app.seeds.depth_expansion import LESSONS, REVISION, seed_depth_expansion

ROOT = Path(__file__).resolve().parent.parent


def ensure_foundation_collection(db):
    version = 'LOCAL_PNC_FOUNDATIONS_2026'
    scheme = CURRICULA[version]
    track = db.get(ProgramTrack, 8)
    if not track:
        raise ValueError('Existing PNC track 8 is required; run the normal catalog bootstrap first.')
    track.title = 'PNC nursing foundations'
    track.description = scheme['batch_note']
    track.badge = 'Supplementary study'
    track.university_board_tags = 'PNC / PNMC — editorial foundation practice'
    for course in scheme['courses']:
        if db.query(Subject).filter_by(curriculum_id=version, code=course['code']).first():
            continue
        db.add(Subject(track_id=8, curriculum_id=version, code=course['code'],
            canonical_key=course['key'], name=course['name'], level_number=1, credit_hours=0,
            description=scheme['batch_note'], source_url=scheme['source_url'],
            publication_status='published', quality_note='Editorial foundation grouping; not an official exam scheme.'))
    db.flush()


def report(db):
    result = []
    for track in db.query(ProgramTrack).order_by(ProgramTrack.id):
        courses = []
        for subject in db.query(Subject).filter_by(track_id=track.id, publication_status='published').order_by(Subject.id):
            units = db.query(StudyUnit).filter_by(subject_id=subject.id).all()
            added = [u for u in units if (u.quality_note or '').startswith(REVISION)]
            courses.append(dict(curriculum=subject.curriculum_id, code=subject.code, title=subject.name,
                published_lessons=sum(u.publication_status == 'published' for u in units),
                expansion_lessons=len(added), expansion_drafts=sum(u.publication_status != 'published' for u in added),
                remaining='Full outcome and assessment depth review still required'))
        result.append(dict(track_id=track.id, title=track.title, courses=courses))
    return result


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--apply', action='store_true')
    parser.add_argument('--foundations', action='store_true', help='Enrich the depth lessons with prerequisite teaching and diagnostic practice')
    parser.add_argument('--bsn-bank', action='store_true', help='Install the original BSN reasoning bank; clinical cases remain drafts')
    args = parser.parse_args()
    backup = None
    if args.apply:
        if engine.url.get_backend_name() != 'sqlite':
            raise ValueError('This local application command only supports SQLite backups.')
        source = Path(engine.url.database).resolve()
        if not source.is_file():
            raise ValueError('Configured database does not exist.')
        backup = ROOT / 'backups' / ('before-depth-' + datetime.now(timezone.utc).strftime('%Y%m%dT%H%M%S%fZ') + '.sqlite')
        backup.parent.mkdir(exist_ok=True)
        with sqlite3.connect(str(source)) as src, sqlite3.connect(str(backup)) as dst:
            src.backup(dst)
            if dst.execute('PRAGMA quick_check').fetchone()[0] != 'ok':
                raise ValueError('Backup verification failed')
    with SessionLocal() as db:
        if args.apply:
            ensure_foundation_collection(db)
            changes = seed_depth_expansion(db)
            if args.foundations:
                from app.seeds.foundation_layers import seed_foundation_layers
                changes['foundations'] = seed_foundation_layers(db)
            if args.bsn_bank:
                from app.seeds.bsn_reasoning_bank import seed_bsn_reasoning_bank
                changes['bsn_reasoning_bank'] = seed_bsn_reasoning_bank(db)
            validate_publication(db)
            db.commit()
        else:
            changes = {'mode': 'preview; use --apply to install'}
        payload = dict(revision=REVISION, unique_authored_lessons=len(LESSONS), changes=changes,
                       backup=str(backup) if backup else None, tracks=report(db),
                       scope='Supplementary lessons, not complete official outcome coverage. Clinical cases remain drafts.')
    target = ROOT / 'docs' / ('BSN_BANK_EXPANSION_2026-12-01.json' if args.bsn_bank else 'FOUNDATION_EXPANSION_2026-11-28.json' if args.foundations else 'DEPTH_EXPANSION_2026-11-28.json')
    target.write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding='utf-8')
    print(json.dumps({k:v for k,v in payload.items() if k != 'tracks'}))
    print(str(target))


if __name__ == '__main__':
    main()
