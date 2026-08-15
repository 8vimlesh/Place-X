import logging
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from app.core.config import settings
from app.db.database import connect_to_mongo, close_mongo_connection
from app.api import users, auth, companies, jobs, applications, company_notes, dashboard, assessments, interviews, skills, preparation, documents, resumes, analytics, notifications, calendar, ai
from app.services.reminder_scheduler import start_scheduler, stop_scheduler
from fastapi.encoders import ENCODERS_BY_TYPE
from bson import ObjectId
from slowapi import _rate_limit_exceeded_handler
from slowapi.errors import RateLimitExceeded
from app.core.dependencies import limiter

ENCODERS_BY_TYPE[ObjectId] = str

app = FastAPI(
    title=settings.PROJECT_NAME,
    description="Backend API for Place X - Student Placement Command Center",
    version=settings.VERSION,
)

app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    logging.error(f"Unhandled Exception: {exc}", exc_info=True)
    return JSONResponse(
        status_code=500,
        content={"detail": f"Internal server error: {str(exc)}"},
        headers={"Access-Control-Allow-Origin": "*"}
    )

@app.middleware("http")
async def add_security_headers(request: Request, call_next):
    response = await call_next(request)
    response.headers["Content-Security-Policy"] = "default-src 'self'"
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains"
    response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
    return response

# MongoDB Lifecycle events
@app.on_event("startup")
def startup_db_client():
    connect_to_mongo()
    start_scheduler()

@app.on_event("shutdown")
def shutdown_db_client():
    stop_scheduler()
    close_mongo_connection()

# Configure CORS
origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:3000",
    "http://127.0.0.1:3000",
]
if settings.FRONTEND_URLS:
    origins.extend([url.strip() for url in settings.FRONTEND_URLS.split(",") if url.strip()])

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include Routers
app.include_router(auth.router, prefix=f"{settings.API_V1_STR}/auth", tags=["Authentication"])
app.include_router(users.router, prefix=f"{settings.API_V1_STR}/users", tags=["Users"])
app.include_router(companies.router, prefix=f"{settings.API_V1_STR}/companies", tags=["Companies"])
app.include_router(jobs.router, prefix=f"{settings.API_V1_STR}/jobs", tags=["Jobs"])
app.include_router(applications.router, prefix=f"{settings.API_V1_STR}/applications", tags=["Applications"])
app.include_router(dashboard.router, prefix="/api/v1/dashboard", tags=["dashboard"])
app.include_router(assessments.router, prefix="/api/v1/assessments", tags=["assessments"])
app.include_router(interviews.router, prefix="/api/v1/interviews", tags=["interviews"])
app.include_router(skills.router, prefix="/api/v1/skills", tags=["skills"])
app.include_router(preparation.router, prefix="/api/v1/preparation", tags=["preparation"])
app.include_router(documents.router, prefix="/api/v1/documents", tags=["documents"])
app.include_router(resumes.router, prefix="/api/v1/resumes", tags=["resumes"])
app.include_router(analytics.router, prefix="/api/v1/analytics", tags=["analytics"])
app.include_router(company_notes.router, prefix=f"{settings.API_V1_STR}/company-notes", tags=["Company Notes"])
app.include_router(notifications.router, prefix=f"{settings.API_V1_STR}/notifications", tags=["Notifications"])
app.include_router(calendar.router, prefix=f"{settings.API_V1_STR}", tags=["Calendar"])
app.include_router(ai.router, prefix=f"{settings.API_V1_STR}/ai", tags=["AI Intelligence"])

@app.get("/")
def root():
    return {"message": "Welcome to Place X API"}

@app.get("/health")
def health_check():
    return {"status": "ok"}

