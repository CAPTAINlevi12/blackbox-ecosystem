from collections.abc import Generator
from typing import Optional

from sqlalchemy import Engine, create_engine, text
from sqlalchemy.engine import make_url
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import DeclarativeBase, Session, sessionmaker

from app.core.config import get_settings


class Base(DeclarativeBase):
    """Shared SQLAlchemy declarative base for ORM models."""


def create_db_engine(database_url: str) -> Engine:
    """Create a SQLAlchemy engine configured for PostgreSQL (or SQLite in tests)."""
    url = make_url(database_url)
    kwargs: dict[str, object] = {"pool_pre_ping": True}
    if url.drivername.startswith("sqlite"):
        kwargs["connect_args"] = {"check_same_thread": False}
    else:
        kwargs["connect_args"] = {"connect_timeout": 3}
    return create_engine(database_url, **kwargs)


settings = get_settings()
engine = create_db_engine(settings.database_url)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


def get_db() -> Generator[Session, None, None]:
    """Yield a scoped database session per request."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def check_db_connection(db_engine: Optional[Engine] = None) -> tuple[bool, str, Optional[str]]:
    """Run a lightweight SELECT 1 check without exposing connection credentials."""
    target_engine = db_engine or engine
    dialect = target_engine.dialect.name
    try:
        with target_engine.connect() as conn:
            conn.execute(text("SELECT 1"))
        return True, dialect, None
    except SQLAlchemyError as exc:
        # Return only the exception class and first line to avoid leaking sensitive details.
        summary = str(exc).splitlines()[0] if str(exc) else exc.__class__.__name__
        return False, dialect, f"{exc.__class__.__name__}: {summary[:160]}"
