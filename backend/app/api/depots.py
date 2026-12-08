from fastapi import APIRouter, Depends, HTTPException, Response
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.api.common import get_or_404
from app.db import get_db
from app.models import Depot, Order, Vehicle
from app.schemas import DepotCreate, DepotRead, DepotUpdate

router = APIRouter(prefix="/depots", tags=["depots"])


@router.get("", response_model=list[DepotRead])
def list_depots(db: Session = Depends(get_db)):
    return db.scalars(select(Depot).order_by(Depot.name)).all()


@router.post("", response_model=DepotRead, status_code=201)
def create_depot(payload: DepotCreate, db: Session = Depends(get_db)):
    depot = Depot(**payload.model_dump())
    db.add(depot)
    db.commit()
    return depot


@router.get("/{depot_id}", response_model=DepotRead)
def get_depot(depot_id: int, db: Session = Depends(get_db)):
    return get_or_404(db, Depot, depot_id, "Depot")


@router.patch("/{depot_id}", response_model=DepotRead)
def update_depot(depot_id: int, payload: DepotUpdate, db: Session = Depends(get_db)):
    depot = get_or_404(db, Depot, depot_id, "Depot")
    for key, value in payload.model_dump(exclude_unset=True).items():
        setattr(depot, key, value)
    db.commit()
    return depot


@router.delete("/{depot_id}", status_code=204)
def delete_depot(depot_id: int, db: Session = Depends(get_db)):
    depot = get_or_404(db, Depot, depot_id, "Depot")
    vehicles = db.scalar(select(func.count()).select_from(Vehicle).where(Vehicle.depot_id == depot_id))
    orders = db.scalar(select(func.count()).select_from(Order).where(Order.depot_id == depot_id))
    if vehicles or orders:
        raise HTTPException(
            status_code=409,
            detail=f"This depot still has {vehicles} vehicle(s) and {orders} order(s). Move or delete them first.",
        )
    db.delete(depot)
    db.commit()
    return Response(status_code=204)
