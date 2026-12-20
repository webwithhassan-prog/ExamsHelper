"""Only versioned source-linked imports run at startup; legacy generators are archival."""
from app.seeds.seed_categories_and_tracks import seed_categories_and_tracks
from app.services.curriculum_registry import CURRICULA, DEFAULTS
from app.services.content_quality import quarantine_legacy, validate_publication
from app.models import Subject, ProgramTrack, AcademicCategory


def run_all_seeds(db, force=False):
    seed_categories_and_tracks(db)
    for track_id, version in DEFAULTS.items():
        track = db.get(ProgramTrack, track_id)
        curriculum = CURRICULA[version]
        track.title = curriculum["name"] if track_id not in (6, 7) else ("BS Nursing" if track_id == 6 else "BS Computer Science")
        track.description = "Select a source-linked curriculum version. Study material availability is shown separately."
        track.badge = "Source-linked scheme"
        track.university_board_tags = curriculum["name"]
        if track_id == 5:
            track.title = "Engineering entry tests — NET / ECAT"
            track.university_board_tags = "NUST NET; UET ECAT — choose the correct exam and combination"
        elif track_id == 2:
            track.title = "FBISE HSSC Engineering / Computer Science"
        elif track_id == 8:
            track.title = 'PNC nursing foundations'
            track.description = curriculum['batch_note']
            track.badge = 'Supplementary study'
    for category in db.query(AcademicCategory).all():
        category.description = "Browse curriculum sources and available revision material. Coverage varies by course and curriculum version."
    quarantine_legacy(db)
    for version, curriculum in CURRICULA.items():
        for course in curriculum["courses"]:
            subject = db.query(Subject).filter_by(curriculum_id=version, code=course["code"]).first()
            if not subject:
                subject = Subject(curriculum_id=version, code=course["code"], track_id=curriculum["track_id"])
                db.add(subject)
            subject.canonical_key = course["key"]
            subject.name = course["name"]
            subject.level_number = course["semester"]
            subject.credit_hours = course["credits"]
            subject.total_units = 0
            subject.description = curriculum["batch_note"]
            subject.source_url = curriculum["source_url"]
            subject.publication_status = "published"
            subject.quality_note = ("Editorial foundation grouping; not an official exam scheme."
                if version == 'LOCAL_PNC_FOUNDATIONS_2026' else
                "Scheme placement transcribed from source; lesson coverage assessed separately.")
    db.flush()
    from app.seeds.reviewed_content import seed_reviewed_content
    seed_reviewed_content(db)
    from app.seeds.assessment_depth import seed_assessment_depth
    seed_assessment_depth(db)
    from app.seeds.depth_expansion import seed_depth_expansion
    seed_depth_expansion(db)
    from app.seeds.foundation_layers import seed_foundation_layers
    seed_foundation_layers(db)
    from app.seeds.bsn_reasoning_bank import seed_bsn_reasoning_bank
    seed_bsn_reasoning_bank(db)
    from app.seeds.source_checked_releases import seed_source_checked_releases
    seed_source_checked_releases(db)
    validate_publication(db)
    db.commit()
    from app.utils.cache import ttl_cache
    ttl_cache.invalidate_all()


if __name__ == "__main__":
    from app.database import Base, engine, SessionLocal
    from app.content_migrations import migrate_content_schema
    Base.metadata.create_all(engine)
    migrate_content_schema(engine)
    with SessionLocal() as db:
        run_all_seeds(db)
