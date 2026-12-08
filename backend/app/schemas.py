from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field, model_validator

from app.models import OrderStatus, VehicleStatus, VehicleType

# ---------- Depots ----------


class DepotCreate(BaseModel):
    name: str = Field(min_length=1, max_length=120)
    address: str = Field(default="", max_length=255)
    lat: float = Field(ge=-90, le=90)
    lng: float = Field(ge=-180, le=180)


class DepotUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=1, max_length=120)
    address: str | None = Field(default=None, max_length=255)
    lat: float | None = Field(default=None, ge=-90, le=90)
    lng: float | None = Field(default=None, ge=-180, le=180)


class DepotRead(DepotCreate):
    model_config = ConfigDict(from_attributes=True)
    id: int
    created_at: datetime


# ---------- Vehicles ----------


class VehicleCreate(BaseModel):
    name: str = Field(min_length=1, max_length=120)
    plate: str | None = Field(default=None, max_length=32)
    type: VehicleType
    capacity_kg: float = Field(gt=0, le=20000)
    fuel_l_per_100km: float = Field(gt=0, le=60)
    avg_speed_kmh: float = Field(gt=0, le=120)
    max_shift_hours: float = Field(default=8.0, gt=0, le=16)
    driver_name: str | None = Field(default=None, max_length=120)
    depot_id: int


class VehicleUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=1, max_length=120)
    plate: str | None = Field(default=None, max_length=32)
    type: VehicleType | None = None
    capacity_kg: float | None = Field(default=None, gt=0, le=20000)
    fuel_l_per_100km: float | None = Field(default=None, gt=0, le=60)
    avg_speed_kmh: float | None = Field(default=None, gt=0, le=120)
    max_shift_hours: float | None = Field(default=None, gt=0, le=16)
    driver_name: str | None = Field(default=None, max_length=120)
    status: VehicleStatus | None = None
    depot_id: int | None = None


class VehicleRead(VehicleCreate):
    model_config = ConfigDict(from_attributes=True)
    id: int
    status: VehicleStatus


# ---------- Orders ----------


class OrderCreate(BaseModel):
    reference: str | None = Field(default=None, max_length=32)
    customer_name: str = Field(min_length=1, max_length=120)
    customer_phone: str | None = Field(default=None, max_length=32)
    address: str = Field(min_length=1, max_length=255)
    lat: float = Field(ge=-90, le=90)
    lng: float = Field(ge=-180, le=180)
    weight_kg: float = Field(gt=0, le=5000)
    window_start: datetime
    window_end: datetime
    service_minutes: int = Field(default=5, ge=0, le=240)
    priority: int = Field(default=1, ge=1, le=3)
    depot_id: int

    @model_validator(mode="after")
    def window_is_valid(self) -> "OrderCreate":
        if self.window_end <= self.window_start:
            raise ValueError("window_end must be after window_start")
        return self


class OrderUpdate(BaseModel):
    customer_name: str | None = Field(default=None, min_length=1, max_length=120)
    customer_phone: str | None = Field(default=None, max_length=32)
    address: str | None = Field(default=None, min_length=1, max_length=255)
    lat: float | None = Field(default=None, ge=-90, le=90)
    lng: float | None = Field(default=None, ge=-180, le=180)
    weight_kg: float | None = Field(default=None, gt=0, le=5000)
    window_start: datetime | None = None
    window_end: datetime | None = None
    service_minutes: int | None = Field(default=None, ge=0, le=240)
    priority: int | None = Field(default=None, ge=1, le=3)
    status: OrderStatus | None = None
    depot_id: int | None = None


class OrderRead(OrderCreate):
    model_config = ConfigDict(from_attributes=True)
    id: int
    reference: str
    status: OrderStatus
    created_at: datetime
