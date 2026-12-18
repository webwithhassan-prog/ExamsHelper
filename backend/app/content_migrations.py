"""Additive migration; retains old content IDs and all student history."""
from sqlalchemy import inspect, text


def migrate_content_schema(engine):
    additions = {
        "publication_status": "VARCHAR(30) NOT NULL DEFAULT 'review_required'",
        "quality_note": "TEXT",
        "source_url": "TEXT",
    }
    with engine.begin() as connection:
        for table in ("subjects", "study_units", "mcq_questions"):
            existing = {c["name"] for c in inspect(connection).get_columns(table)}
            fields = dict(additions)
            if table == "subjects":
                fields.update(curriculum_id="VARCHAR(100)", canonical_key="VARCHAR(100)")
            for name, definition in fields.items():
                if name not in existing:
                    connection.execute(text(f"ALTER TABLE {table} ADD COLUMN {name} {definition}"))
        connection.execute(text("CREATE INDEX IF NOT EXISTS ix_subject_curriculum ON subjects (curriculum_id)"))
        connection.execute(text("CREATE UNIQUE INDEX IF NOT EXISTS uq_subject_curriculum_code ON subjects (curriculum_id, code)"))
        if connection.dialect.name == "postgresql":
            connection.execute(text("ALTER TABLE subjects ALTER COLUMN credit_hours TYPE DOUBLE PRECISION"))

