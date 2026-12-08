from fastapi import APIRouter, Depends
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.db import get_db
from app.models import Depot, Order, OrderStatus, Vehicle, VehicleStatus, VehicleType

router = APIRouter(tags=["summary"])


def _counts(db: Session, column, enum_cls) -> dict[str, int]:
    rows = db.execute(select(column, func.count()).group_by(column)).all()
    result = {member.value: 0 for member in enum_cls}
    for key, count in rows:
        result[key.value] = count
    return result


@router.get("/summary")
def summary(db: Session = Depends(get_db)) -> dict:
    return {
        "orders": _counts(db, Order.status, OrderStatus),
        "vehicles_by_type": _counts(db, Vehicle.type, VehicleType),
        "vehicles_by_status": _counts(db, Vehicle.status, VehicleStatus),
        "depots": db.scalar(select(func.count()).select_from(Depot)) or 0,
    }
