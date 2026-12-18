"""Test helper: seed once per process, hand every test its own private in-memory copy."""
import contextlib
import io
import sqlite3
import threading
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool
from app.database import Base

_templates = {}
_lock = threading.Lock()


def _build_template(migrate):
    from app.seeds.main_seed import run_all_seeds
    engine = create_engine("sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool)
    Base.metadata.create_all(engine)
    if migrate:
        from app.content_migrations import migrate_content_schema
        migrate_content_schema(engine)
    with contextlib.redirect_stdout(io.StringIO()):
        with sessionmaker(bind=engine)() as db:
            run_all_seeds(db)
    return engine  # keeps the StaticPool connection (and its data) alive


def seeded_engine(migrate=False):
    """Fresh, fully isolated in-memory engine equal to create_all[+migrate]+run_all_seeds."""
    with _lock:
        if migrate not in _templates:
            _templates[migrate] = _build_template(migrate)
        source = _templates[migrate].raw_connection().driver_connection

    def creator():
        conn = sqlite3.connect(":memory:", check_same_thread=False)
        with _lock:
            source.backup(conn)
        return conn
    return create_engine("sqlite://", creator=creator, poolclass=StaticPool)
