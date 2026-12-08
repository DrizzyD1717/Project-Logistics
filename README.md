# Last-Mile Dispatch

Route optimization and dispatch for mixed fleets (bikes, cars, vans). Final-year project.

## Stack

- Backend: Python, FastAPI, SQLAlchemy, SQLite (PostgreSQL optional)
- Frontend: Next.js 16.4.6 (App Router), React 19
- Later slices: OR-Tools, OSRM, Leaflet, WebSockets

See `docs/ROADMAP.md` for the slice plan.

## Requirements

- Python 3.11 or newer
- Node.js 20.9 or newer
- No Docker or database server needed. The app uses a local SQLite file by default.

## Run it

### 1. Backend

```bash
cd backend
python -m venv .venv
source .venv/bin/activate        # Git Bash on Windows: source .venv/Scripts/activate
                                 # Windows cmd/PowerShell: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env             # Windows cmd: copy .env.example .env
uvicorn app.main:app --reload --port 8000
```

Load sample Lagos data (1 depot, 6 vehicles, 14 orders for today):

```bash
python -m app.seed
```

Check it: http://localhost:8000/docs (try the endpoints there)

Run tests (in a second terminal, same folder, venv active):

```bash
pytest
```

### 2. Frontend

```bash
cd frontend
cp .env.example .env.local       # Windows cmd: copy .env.example .env.local
npm install
npm run dev
```

Open http://localhost:3000. If you loaded the sample data, you will see the Overview with the delivery-window board.

## Changing the database structure

Tables are created automatically when the API starts. When a later slice changes a table, the old `dispatch.db` no longer matches. During development, wipe and reload with:

```bash
python -m app.seed --reset
```

## Using PostgreSQL instead (optional)

Not needed for the project. If you later want it, install PostgreSQL (or run `docker compose up -d` if you have Docker) and set `DATABASE_URL` in `backend/.env` to the PostgreSQL line shown in `.env.example`.

## Troubleshooting

- API marked red: confirm the backend is running on port 8000 and `CORS_ORIGINS` in `backend/.env` includes `http://localhost:3000`.
- `pip install` fails on `psycopg`: it is only needed for PostgreSQL. Remove that line from `requirements.txt` and try again.
