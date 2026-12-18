"""Additive access/assessment migration: never rewrite historical purchases or scores."""
from sqlalchemy import inspect, text


def migrate_security_schema(engine):
    with engine.begin() as connection:
        inspector = inspect(connection)
        for table in ("payments", "enrollments"):
            if table not in inspector.get_table_names():
                continue
            columns = {c["name"] for c in inspector.get_columns(table)}
            for column in ("scope_track_id", "scope_level"):
                if column not in columns:
                    connection.execute(text(f"ALTER TABLE {table} ADD COLUMN {column} INTEGER"))
