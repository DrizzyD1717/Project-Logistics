"""Load sample Lagos data so the dashboard has something to show.

    python -m app.seed            # adds sample data if the database is empty
    python -m app.seed --reset    # wipes everything first

Coordinates are approximate neighbourhood centres, good enough for development.
Vehicle specs are typical figures, not measurements. Replace them with your own.
"""

import argparse
from datetime import date, datetime, time

from sqlalchemy import select

from app import models  # noqa: F401
from app.db import Base, SessionLocal, engine
from app.models import Depot, Order, Vehicle, VehicleType

DEPOTS = [
    ("Ikeja Hub", "Allen Avenue, Ikeja", 6.6018, 3.3515),
]

# name, plate, type, capacity_kg, litres per 100 km, avg speed km/h, driver
VEHICLES = [
    ("Bike 1", "LSR-101-AA", VehicleType.bike, 25, 2.5, 28, "Sola Adeyinka"),
    ("Bike 2", "LSR-102-AA", VehicleType.bike, 25, 2.5, 28, "Musa Garba"),
    ("Bike 3", "LSR-103-AA", VehicleType.bike, 25, 2.5, 28, "Chinedu Ibe"),
    ("Car 1", "KJA-201-AB", VehicleType.car, 150, 9.0, 22, "Taiwo Salami"),
    ("Car 2", "KJA-202-AB", VehicleType.car, 150, 9.0, 22, "Rasheed Bello"),
    ("Van 1", "APP-301-AC", VehicleType.van, 800, 13.0, 20, "Gbenga Ojo"),
]

# customer, address, lat, lng, kg, window start hour, window end hour, priority
ORDERS = [
    ("Adaeze Okafor", "Yaba", 6.5095, 3.3711, 3, 9, 11, 1),
    ("Tunde Bakare", "Surulere", 6.4969, 3.3556, 12, 9, 12, 2),
    ("Chioma Eze", "Maryland", 6.5719, 3.3646, 5, 8, 10, 1),
    ("Ibrahim Musa", "Ojota", 6.5833, 3.3833, 20, 10, 13, 1),
    ("Funke Adeyemi", "Gbagada", 6.5547, 3.3897, 8, 10, 12, 3),
    ("Emeka Nwosu", "Ikoyi", 6.4515, 3.4350, 45, 11, 14, 1),
    ("Bola Ogunleye", "Victoria Island", 6.4281, 3.4219, 60, 12, 15, 2),
    ("Zainab Lawal", "Lekki Phase 1", 6.4478, 3.4723, 15, 13, 16, 1),
    ("Segun Adebayo", "Ajah", 6.4698, 3.5852, 4, 14, 17, 1),
    ("Ngozi Obi", "Apapa", 6.4489, 3.3586, 300, 9, 13, 2),
    ("Kemi Balogun", "Ikorodu", 6.6194, 3.5105, 10, 13, 17, 1),
    ("Yusuf Danjuma", "Festac", 6.4668, 3.2817, 22, 12, 16, 1),
    ("Amaka Okeke", "Ogba", 6.6310, 3.3350, 6, 8, 11, 1),
    ("Femi Alabi", "Oshodi", 6.5568, 3.3467, 18, 10, 14, 1),
]


def run(reset: bool) -> None:
    if reset:
        Base.metadata.drop_all(engine)
    Base.metadata.create_all(engine)

    with SessionLocal() as db:
        if db.scalar(select(Depot.id).limit(1)) is not None:
            print("Database already has data. Use --reset to start over.")
            return

        depots = [Depot(name=n, address=a, lat=la, lng=lo) for n, a, la, lo in DEPOTS]
        db.add_all(depots)
        db.flush()
        depot = depots[0]

        for name, plate, vtype, cap, fuel, speed, driver in VEHICLES:
            db.add(
                Vehicle(
                    name=name, plate=plate, type=vtype, capacity_kg=cap,
                    fuel_l_per_100km=fuel, avg_speed_kmh=speed, driver_name=driver,
                    depot_id=depot.id,
                )
            )

        today = date.today()
        for i, (cust, addr, lat, lng, kg, h1, h2, prio) in enumerate(ORDERS, start=1):
            db.add(
                Order(
                    reference=f"ORD-{i:04d}", customer_name=cust,
                    customer_phone=f"+234 800 000 {i:04d}", address=addr, lat=lat, lng=lng,
                    weight_kg=kg, window_start=datetime.combine(today, time(h1)),
                    window_end=datetime.combine(today, time(h2)), priority=prio,
                    depot_id=depot.id,
                )
            )
        db.commit()
        print(f"Added {len(depots)} depot, {len(VEHICLES)} vehicles, {len(ORDERS)} orders.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--reset", action="store_true", help="drop all tables first")
    run(parser.parse_args().reset)
