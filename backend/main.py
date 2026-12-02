from pathlib import Path

from fastapi import Depends, FastAPI, Request, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles
from sqlalchemy.orm import Session

from .database import get_user_session, USERS_DB_DIR
from .routers import employees, projects, settings, tasks, team, waits, wall
app = FastAPI(title="THE PRESSURE API", version="2.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:8000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

FRONTEND_DIR = Path(__file__).resolve().parents[1] / "frontend"
app.mount("/assets", StaticFiles(directory=str(FRONTEND_DIR)), name="assets")


# Reuse the sole legacy profile on upgrade. Multiple old profiles stay intact.
legacy_profiles = list(USERS_DB_DIR.glob("*.db"))
profile = legacy_profiles[0].stem if len(legacy_profiles) == 1 else "device"

def get_user_db():
    db = get_user_session(profile)
    try:
        yield db
    finally:
        db.close()

for r in [projects.router, tasks.router, employees.router, waits.router,
          wall.router, team.router, settings.router]:
    # Override the default Depends() in each router to use get_user_db
    app.include_router(r, dependencies=[])

# Override Session dependency for all data routers
app.dependency_overrides[Session] = get_user_db


# ── Static routes ─────────────────────────────────────────────────

@app.get("/")
def index():
    return FileResponse(str(FRONTEND_DIR / "index.html"))


@app.get("/health")
def health():
    return {"ok": True}
