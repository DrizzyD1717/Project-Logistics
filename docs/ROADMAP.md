# Build roadmap

Each slice is a zip you extract over the project folder. Every slice is runnable and tested before moving on.

| Slice | What it adds |
|---|---|
| 0 | Foundation: repo layout, PostGIS in Docker, FastAPI skeleton, Next.js 16.4.6 shell with a status page |
| 1 | Data model and CRUD: depots, vehicles (bike, car, van), orders, migrations |
| 2 | Simulation data: Lagos order generator, Solomon benchmark loader |
| 3 | Distance matrix service: OSRM client with car and motorcycle profiles, offline fallback |
| 4 | Cost and fuel model, plus the naive baseline dispatcher (first-come, first-served) |
| 5 | OR-Tools solver for mixed-fleet VRP with time windows |
| 6 | Own algorithm: Nearest Neighbor + 2-opt (and optionally a Genetic Algorithm) |
| 7 | Dispatcher dashboard: map, orders, optimize and assign |
| 8 | Driver/rider PWA: ordered stops, geofenced proof of delivery, OTP |
| 9 | Live tracking: WebSockets, rider movement simulator, delay alerts |
| 10 | Dynamic re-routing for new orders and delays |
| 11 | Evaluation mode: baseline vs optimized vs mixed fleet, analytics charts |
| 12 | Polish: docs, seed data, deployment notes, defense demo script |
