from fastapi import APIRouter, Depends, HTTPException, Response
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.api.common import get_or_404, require_depot
from app.db import get_db
from app.models import Vehicle, VehicleStatus, VehicleType
from app.schemas import VehicleCreate, VehicleRead, VehicleUpdate

router = APIRouter(prefix="/vehicles", tags=["vehicles"])


@router.get("", response_model=list[VehicleRead])
def list_vehicles(
    type: VehicleType | None = None,
    status: VehicleStatus | None = None,
    depot_id: int | None = None,
    db: Session = Depends(get_db),
):
    query = select(Vehicle).order_by(Vehicle.type, Vehicle.name)
    if type:
        query = query.where(Vehicle.type == type)
    if status:
        query = query.where(Vehicle.status == status)
    if depot_id:
        query = query.where(Vehicle.depot_id == depot_id)
    return db.scalars(query).all()


@router.post("", response_model=VehicleRead, status_code=201)
def create_vehicle(payload: VehicleCreate, db: Session = Depends(get_db)):
    require_depot(db, payload.depot_id)
    vehicle = Vehicle(**payload.model_dump())
    db.add(vehicle)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=409, detail="A vehicle with this plate number already exists")
    return vehicle


@router.get("/{vehicle_id}", response_model=VehicleRead)
def get_vehicle(vehicle_id: int, db: Session = Depends(get_db)):
    return get_or_404(db, Vehicle, vehicle_id, "Vehicle")


@router.patch("/{vehicle_id}", response_model=VehicleRead)
def update_vehicle(vehicle_id: int, payload: VehicleUpdate, db: Session = Depends(get_db)):
    vehicle = get_or_404(db, Vehicle, vehicle_id, "Vehicle")
    changes = payload.model_dump(exclude_unset=True)
    if "depot_id" in changes and changes["depot_id"] is not None:
        require_depot(db, changes["depot_id"])
    for key, value in changes.items():
        setattr(vehicle, key, value)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=409, detail="A vehicle with this plate number already exists")
    return vehicle


@router.delete("/{vehicle_id}", status_code=204)
def delete_vehicle(vehicle_id: int, db: Session = Depends(get_db)):
    vehicle = get_or_404(db, Vehicle, vehicle_id, "Vehicle")
    db.delete(vehicle)
    db.commit()
    return Response(status_code=204)
