import uuid

from fastapi import APIRouter, Depends, HTTPException, Response
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.api.common import get_or_404, require_depot
from app.db import get_db
from app.models import Order, OrderStatus
from app.schemas import OrderCreate, OrderRead, OrderUpdate

router = APIRouter(prefix="/orders", tags=["orders"])


@router.get("", response_model=list[OrderRead])
def list_orders(
    status: OrderStatus | None = None,
    depot_id: int | None = None,
    db: Session = Depends(get_db),
):
    query = select(Order).order_by(Order.window_start, Order.id)
    if status:
        query = query.where(Order.status == status)
    if depot_id:
        query = query.where(Order.depot_id == depot_id)
    return db.scalars(query).all()


@router.post("", response_model=OrderRead, status_code=201)
def create_order(payload: OrderCreate, db: Session = Depends(get_db)):
    require_depot(db, payload.depot_id)
    data = payload.model_dump()
    reference = data.pop("reference", None)
    order = Order(**data, reference=reference or f"TMP-{uuid.uuid4().hex[:12]}")
    db.add(order)
    try:
        db.flush()  # assigns order.id
        if not reference:
            order.reference = f"ORD-{order.id:04d}"
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=409, detail="An order with this reference already exists")
    return order


@router.get("/{order_id}", response_model=OrderRead)
def get_order(order_id: int, db: Session = Depends(get_db)):
    return get_or_404(db, Order, order_id, "Order")


@router.patch("/{order_id}", response_model=OrderRead)
def update_order(order_id: int, payload: OrderUpdate, db: Session = Depends(get_db)):
    order = get_or_404(db, Order, order_id, "Order")
    changes = payload.model_dump(exclude_unset=True)
    if "depot_id" in changes and changes["depot_id"] is not None:
        require_depot(db, changes["depot_id"])

    start = changes.get("window_start", order.window_start)
    end = changes.get("window_end", order.window_end)
    if end <= start:
        raise HTTPException(status_code=422, detail="window_end: must be after window_start")

    for key, value in changes.items():
        setattr(order, key, value)
    db.commit()
    return order


@router.delete("/{order_id}", status_code=204)
def delete_order(order_id: int, db: Session = Depends(get_db)):
    order = get_or_404(db, Order, order_id, "Order")
    db.delete(order)
    db.commit()
    return Response(status_code=204)
