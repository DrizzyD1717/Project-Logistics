import enum
from datetime import datetime

from sqlalchemy import DateTime, Enum, Float, ForeignKey, Integer, String, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db import Base


class VehicleType(str, enum.Enum):
    bike = "bike"
    car = "car"
    van = "van"


class VehicleStatus(str, enum.Enum):
    available = "available"
    on_route = "on_route"
    offline = "offline"


class OrderStatus(str, enum.Enum):
    pending = "pending"
    assigned = "assigned"
    in_transit = "in_transit"
    delivered = "delivered"
    failed = "failed"


def _enum(enum_cls: type[enum.Enum]) -> Enum:
    # native_enum=False keeps this portable between SQLite and PostgreSQL.
    return Enum(enum_cls, native_enum=False, length=20)


class Depot(Base):
    __tablename__ = "depots"

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(120))
    address: Mapped[str] = mapped_column(String(255), default="")
    lat: Mapped[float] = mapped_column(Float)
    lng: Mapped[float] = mapped_column(Float)
    created_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())

    vehicles: Mapped[list["Vehicle"]] = relationship(back_populates="depot")
    orders: Mapped[list["Order"]] = relationship(back_populates="depot")


class Vehicle(Base):
    __tablename__ = "vehicles"

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(120))
    plate: Mapped[str | None] = mapped_column(String(32), unique=True, nullable=True)
    type: Mapped[VehicleType] = mapped_column(_enum(VehicleType))
    capacity_kg: Mapped[float] = mapped_column(Float)
    fuel_l_per_100km: Mapped[float] = mapped_column(Float)
    avg_speed_kmh: Mapped[float] = mapped_column(Float)
    max_shift_hours: Mapped[float] = mapped_column(Float, default=8.0)
    driver_name: Mapped[str | None] = mapped_column(String(120), nullable=True)
    status: Mapped[VehicleStatus] = mapped_column(_enum(VehicleStatus), default=VehicleStatus.available)
    depot_id: Mapped[int] = mapped_column(ForeignKey("depots.id"))

    depot: Mapped[Depot] = relationship(back_populates="vehicles")


class Order(Base):
    __tablename__ = "orders"

    id: Mapped[int] = mapped_column(primary_key=True)
    reference: Mapped[str] = mapped_column(String(32), unique=True)
    customer_name: Mapped[str] = mapped_column(String(120))
    customer_phone: Mapped[str | None] = mapped_column(String(32), nullable=True)
    address: Mapped[str] = mapped_column(String(255))
    lat: Mapped[float] = mapped_column(Float)
    lng: Mapped[float] = mapped_column(Float)
    weight_kg: Mapped[float] = mapped_column(Float)
    window_start: Mapped[datetime] = mapped_column(DateTime)
    window_end: Mapped[datetime] = mapped_column(DateTime)
    service_minutes: Mapped[int] = mapped_column(Integer, default=5)
    priority: Mapped[int] = mapped_column(Integer, default=1)  # 1 normal, 2 high, 3 urgent
    status: Mapped[OrderStatus] = mapped_column(_enum(OrderStatus), default=OrderStatus.pending)
    depot_id: Mapped[int] = mapped_column(ForeignKey("depots.id"))
    created_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())

    depot: Mapped[Depot] = relationship(back_populates="orders")
