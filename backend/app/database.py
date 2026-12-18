import os
from sqlalchemy import create_engine, event
from sqlalchemy.orm import sessionmaker, DeclarativeBase
from app.config import settings

# Normalize postgres:// -> postgresql:// (required by Render, Railway, Neon, Supabase)
_raw_db_url = os.getenv("DATABASE_URL", settings.DATABASE_URL)
if _raw_db_url.startswith("postgres://"):
    _raw_db_url = "postgresql://" + _raw_db_url[len("postgres://"):]
if _raw_db_url.startswith("postgresql://"):
    # Pin the installed driver rather than relying on a SQLAlchemy-version default.
    _raw_db_url = "postgresql+psycopg2://" + _raw_db_url[len("postgresql://"):]
DATABASE_URL = _raw_db_url

is_sqlite = DATABASE_URL.startswith("sqlite")
is_postgres = DATABASE_URL.startswith("postgresql")

if is_sqlite:
    engine = create_engine(
        DATABASE_URL,
        connect_args={"check_same_thread": False, "timeout": 30},
        echo=False
    )

    @event.listens_for(engine, "connect")
    def set_sqlite_pragma(dbapi_connection, connection_record):
        cursor = dbapi_connection.cursor()
        cursor.execute("PRAGMA journal_mode=WAL;")
        cursor.execute("PRAGMA synchronous=NORMAL;")
        cursor.execute("PRAGMA cache_size=-64000;")
        cursor.execute("PRAGMA busy_timeout=5000;")
        cursor.close()

elif is_postgres:
    engine = create_engine(
        DATABASE_URL,
        pool_size=20,
        max_overflow=30,
        pool_timeout=30,
        pool_pre_ping=True,
        pool_recycle=1800,
        echo=False
    )
else:
    engine = create_engine(
        DATABASE_URL,
        echo=False
    )

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

class Base(DeclarativeBase):
    pass

def get_db():
    db = SessionLocal()
    db.info["public_content"] = True
    try:
        yield db
    finally:
        db.close()


# Applies to all student queries, including counts, search, grading and relationships.
# Editorial commands use a separate session; clients cannot opt out through HTTP.
from sqlalchemy.orm import Session, with_loader_criteria

@event.listens_for(Session, "do_orm_execute")
def restrict_unpublished_content(state):
    if not state.is_select or not state.session.info.get("public_content"):
        return
    if state.execution_options.get("editorial_review"):
        return
    from app.models import Subject, StudyUnit, MCQQuestion
    state.statement = state.statement.options(
        with_loader_criteria(Subject, lambda c: c.publication_status == "published", include_aliases=True),
        with_loader_criteria(StudyUnit, lambda c: (c.publication_status == "published") & c.subject.has(Subject.publication_status == "published"), include_aliases=True),
        with_loader_criteria(MCQQuestion, lambda c: (c.publication_status == "published") & c.correct_option.in_(["A", "B", "C", "D"]) & c.subject.has(Subject.publication_status == "published") & c.unit.has(StudyUnit.publication_status == "published"), include_aliases=True),
    )

