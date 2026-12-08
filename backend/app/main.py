from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app import models  # noqa: F401  (registers tables on Base.metadata)
from app.api import depots, health, orders, summary, vehicles
from app.config import get_settings
from app.db import Base, engine

settings = get_settings()


@asynccontextmanager
async def lifespan(_: FastAPI):
    # Creates any missing tables. In development, delete dispatch.db to start fresh
    # after a schema change (or run `python -m app.seed --reset`).
    Base.metadata.create_all(engine)
    yield


app = FastAPI(
    title="Last-Mile Dispatch API",
    version="0.1.0",
    description="Route optimization and dispatch for mixed fleets (bikes, cars, vans).",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health.router, prefix="/api")
app.include_router(depots.router, prefix="/api")
app.include_router(vehicles.router, prefix="/api")
app.include_router(orders.router, prefix="/api")
app.include_router(summary.router, prefix="/api")


@app.get("/")
def root() -> dict:
    return {"name": "Last-Mile Dispatch API", "docs": "/docs"}
