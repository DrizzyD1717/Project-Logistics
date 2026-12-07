from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api import health
from app.config import get_settings

settings = get_settings()

app = FastAPI(
    title="Last-Mile Dispatch API",
    version="0.0.1",
    description="Route optimization and dispatch for mixed fleets (bikes, cars, vans).",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health.router, prefix="/api")


@app.get("/")
def root() -> dict:
    return {"name": "Last-Mile Dispatch API", "docs": "/docs"}
