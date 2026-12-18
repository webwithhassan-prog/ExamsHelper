import os
import time
import uuid
import logging
from contextlib import asynccontextmanager
from fastapi import FastAPI, Request, HTTPException
from sqlalchemy import text
from fastapi.middleware.cors import CORSMiddleware
from starlette.middleware.gzip import GZipMiddleware
from app.config import settings
from app.database import engine, Base, SessionLocal
from app.seeds.main_seed import run_all_seeds
from app.content_migrations import migrate_content_schema
from app.security_migrations import migrate_security_schema
from app.routers import auth, catalog, study, mcq, payments, admin, gamification, ai_tutor, learning, academic

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Create DB tables
    Base.metadata.create_all(bind=engine)
    migrate_content_schema(engine)
    migrate_security_schema(engine)
    # Import versioned curricula; preserve legacy records behind the review gate.
    db = SessionLocal()
    try:
        run_all_seeds(db)
    finally:
        db.close()
    yield

app = FastAPI(
    title=settings.PROJECT_NAME,
    description=settings.PROJECT_DESCRIPTION,
    version=settings.VERSION,
    lifespan=lifespan
)

# --- Security Headers Middleware ---
# Attached before GZip so headers are present on every response including compressed ones.
@app.middleware("http")
async def add_security_headers(request: Request, call_next):
    response = await call_next(request)
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
    response.headers["Permissions-Policy"] = "camera=(), microphone=(), geolocation=()"
    return response

# --- Process Timing Middleware ---
@app.middleware("http")
async def add_process_time_header(request: Request, call_next):
    start_time = time.perf_counter()
    request_id = uuid.uuid4().hex
    try:
        response = await call_next(request)
    except Exception:
        # Do not log bodies, query strings, auth headers or exception messages (which may contain SQL values).
        route = getattr(request.scope.get('route'), 'path', 'unmatched')
        logging.getLogger('prepvault.requests').error('request_failed id=%s method=%s route=%s', request_id, request.method, route)
        from starlette.responses import JSONResponse
        return JSONResponse({'detail': 'Unexpected server error. Please retry.', 'request_id': request_id}, status_code=500,
                            headers={'X-Request-ID': request_id})
    process_time_ms = (time.perf_counter() - start_time) * 1000.0
    response.headers["X-Process-Time-Ms"] = f"{process_time_ms:.2f}ms"
    response.headers['X-Request-ID'] = request_id
    if response.status_code >= 500 or process_time_ms > 2000:
        route = getattr(request.scope.get('route'), 'path', 'unmatched')
        logging.getLogger('prepvault.requests').warning('request_result id=%s method=%s route=%s status=%s duration_ms=%.0f',
            request_id, request.method, route, response.status_code, process_time_ms)
    return response

# GZip Compression: Compresses large Markdown notes and JSON payloads >= 500 bytes by 75%+
app.add_middleware(GZipMiddleware, minimum_size=500)

# --- CORS Middleware ---
# Reads comma-separated allowed origins from ALLOWED_ORIGINS env var.
# Falls back to localhost dev origins when not set.
_origins_raw = os.getenv(
    "ALLOWED_ORIGINS",
    "http://localhost:5173,http://127.0.0.1:5173,http://localhost:3000"
)
_allowed_origins = [o.strip() for o in _origins_raw.split(",") if o.strip()] or ["*"]

app.add_middleware(
    CORSMiddleware,
    allow_origins=_allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include Routers
app.include_router(auth.router, prefix=settings.API_V1_PREFIX)
app.include_router(catalog.router, prefix=settings.API_V1_PREFIX)
app.include_router(study.router, prefix=settings.API_V1_PREFIX)
app.include_router(mcq.router, prefix=settings.API_V1_PREFIX)
app.include_router(payments.router, prefix=settings.API_V1_PREFIX)
app.include_router(admin.router, prefix=settings.API_V1_PREFIX)
app.include_router(gamification.router, prefix=settings.API_V1_PREFIX)
app.include_router(ai_tutor.router, prefix=settings.API_V1_PREFIX)
app.include_router(learning.router, prefix=settings.API_V1_PREFIX)
app.include_router(academic.router, prefix=settings.API_V1_PREFIX)

@app.get("/")
def root():
    return {
        "portal": settings.PROJECT_NAME,
        "status": "online",
        "version": settings.VERSION,
        "docs_url": "/docs"
    }

@app.get("/api/health")
def health_check():
    return {"status": "healthy", "service": settings.PROJECT_NAME}


@app.get('/api/ready')
def readiness_check():
    try:
        with engine.connect() as connection:
            connection.execute(text('SELECT 1'))
    except Exception:
        raise HTTPException(503, 'Database is not ready.')
    return {'status': 'ready'}

