from fastapi import APIRouter, Depends
from sqlalchemy import text
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from app.db import get_db

router = APIRouter(prefix="/health", tags=["health"])


@router.get("")
def health() -> dict:
    """Is the API process up? Does not touch the database."""
    return {"status": "ok"}


@router.get("/db")
def health_db(db: Session = Depends(get_db)) -> dict:
    """Is the database reachable? Works with SQLite (default) or PostgreSQL."""
    try:
        db.execute(text("SELECT 1"))
    except SQLAlchemyError as exc:
        return {"status": "error", "database": "unreachable", "detail": exc.__class__.__name__}

    engine_name = db.get_bind().dialect.name
    result: dict = {"status": "ok", "database": "ok", "engine": engine_name, "postgis": None}

    if engine_name == "postgresql":
        try:
            result["postgis"] = db.execute(text("SELECT PostGIS_Version()")).scalar_one()
        except SQLAlchemyError:
            db.rollback()  # PostGIS is optional; the app does not require it.

    return result
