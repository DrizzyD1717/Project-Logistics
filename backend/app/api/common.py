from typing import TypeVar

from fastapi import HTTPException
from sqlalchemy.orm import Session

from app.models import Depot

T = TypeVar("T")


def get_or_404(db: Session, model: type[T], item_id: int, label: str) -> T:
    item = db.get(model, item_id)
    if item is None:
        raise HTTPException(status_code=404, detail=f"{label} {item_id} not found")
    return item


def require_depot(db: Session, depot_id: int) -> None:
    if db.get(Depot, depot_id) is None:
        raise HTTPException(status_code=422, detail=f"depot_id: depot {depot_id} does not exist")
