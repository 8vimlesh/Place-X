from fastapi import APIRouter, Depends, HTTPException, Query, status
from typing import Optional
from app.schemas.application import ApplicationCreate
from app.repositories.application_repository import ApplicationRepository
from app.repositories.job_repository import JobRepository
from app.core.dependencies import get_current_user
from app.schemas.user import UserInDB
from app.db.database import get_db
from pymongo.database import Database
from pydantic import BaseModel
from datetime import datetime
from app.api.notifications import get_notification_service
from app.services.notification_service import NotificationService
from app.schemas.notification import NotificationCreate, NotificationType, NotificationPriority
from bson import ObjectId

router = APIRouter()

def get_repo(db: Database = Depends(get_db)) -> ApplicationRepository:
    return ApplicationRepository(db)

def get_job_repo(db: Database = Depends(get_db)) -> JobRepository:
    return JobRepository(db)

@router.post("", status_code=status.HTTP_201_CREATED)
def create_application(
    app_in: ApplicationCreate,
    repo: ApplicationRepository = Depends(get_repo),
    job_repo: JobRepository = Depends(get_job_repo),
    current_user: UserInDB = Depends(get_current_user)
):
    # Verify job exists
    job = job_repo.get(str(app_in.job_id))
    if not job:
        raise HTTPException(status_code=400, detail="Invalid job_id")
        
    company_id = str(job["company_id"])
    
    # Check duplicate
    if repo.get_by_user_and_job(str(current_user["_id"]), str(app_in.job_id)):
        raise HTTPException(status_code=400, detail="You have already applied for this job")
        
    return repo.create(app_in, str(current_user["_id"]), company_id)

@router.get("/stats")
def get_application_stats(
    repo: ApplicationRepository = Depends(get_repo),
    current_user: UserInDB = Depends(get_current_user)
):
    return repo.get_stats(str(current_user["_id"]))

@router.get("")
def list_applications(
    search: Optional[str] = None,
    status: Optional[str] = None,
    company_id: Optional[str] = None,
    job_type: Optional[str] = None,
    source: Optional[str] = None,
    date_from: Optional[datetime] = None,
    date_to: Optional[datetime] = None,
    sort: str = "Recently Updated",
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100),
    repo: ApplicationRepository = Depends(get_repo),
    current_user: UserInDB = Depends(get_current_user)
):
    skip = (page - 1) * limit
    apps, total = repo.list(
        user_id=str(current_user["_id"]), 
        search=search,
        status=status,
        company_id=company_id,
        job_type=job_type,
        source=source,
        date_from=date_from,
        date_to=date_to,
        sort=sort,
        skip=skip, 
        limit=limit
    )
    
    return {
        "data": apps,
        "pagination": {
            "page": page,
            "limit": limit,
            "total": total,
            "pages": max(1, (total + limit - 1) // limit)
        }
    }

@router.get("/{application_id}")
def get_application(
    application_id: str,
    repo: ApplicationRepository = Depends(get_repo),
    current_user: UserInDB = Depends(get_current_user)
):
    app = repo.get(application_id, str(current_user["_id"]))
    if not app:
        raise HTTPException(status_code=404, detail="Application not found or access denied")
    return app

@router.get("/{application_id}/overview")
def get_application_overview(
    application_id: str,
    repo: ApplicationRepository = Depends(get_repo),
    current_user: UserInDB = Depends(get_current_user)
):
    overview = repo.get_overview(application_id, str(current_user["_id"]))
    if not overview:
        raise HTTPException(status_code=404, detail="Application not found or access denied")
    return overview

class StatusUpdate(BaseModel):
    status: str
    note: Optional[str] = ""

@router.patch("/{application_id}")
def update_application_status(
    application_id: str,
    status_update: StatusUpdate,
    repo: ApplicationRepository = Depends(get_repo),
    notif_service: NotificationService = Depends(get_notification_service),
    current_user: UserInDB = Depends(get_current_user)
):
    app_before = repo.get(application_id, str(current_user["_id"]))
    if not app_before:
        raise HTTPException(status_code=404, detail="Application not found or access denied")
        
    old_status = app_before["status"]
    company_name = app_before.get("company", {}).get("name", "Company")
    job_title = app_before.get("job", {}).get("title", "Job")
    
    updated = repo.update_status(application_id, str(current_user["_id"]), status_update.status, status_update.note)
    if not updated:
        raise HTTPException(status_code=404, detail="Application not found or access denied")
        
    if old_status != status_update.status:
        # Create history-based unique key to prevent duplicate notifications for same exact transition
        # But this is triggered manually so we can just use time-based or history-based key
        history = list(repo.history.find({"application_id": ObjectId(application_id)}).sort("changed_at", -1).limit(1))
        hist_id = str(history[0]["_id"]) if history else str(ObjectId())
        
        notification = NotificationCreate(
            user_id=current_user["_id"],
            type=NotificationType.APPLICATION_STATUS_CHANGED,
            title="Application update",
            message=f"{company_name} · {job_title}\nYour application moved to {status_update.status}.",
            priority=NotificationPriority.NORMAL,
            entity_type="application",
            entity_id=ObjectId(application_id),
            reminder_key=f"APPLICATION:{application_id}:STATUS:{hist_id}"
        )
        notif_service.create_notification(notification)
        
    return updated

@router.delete("/{application_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_application(
    application_id: str,
    repo: ApplicationRepository = Depends(get_repo),
    current_user: UserInDB = Depends(get_current_user)
):
    if not repo.delete(application_id, str(current_user["_id"])):
        raise HTTPException(status_code=404, detail="Application not found or access denied")
    return None

class FollowUpUpdate(BaseModel):
    follow_up_at: Optional[datetime] = None

@router.patch("/{application_id}/follow-up")
def update_application_follow_up(
    application_id: str,
    follow_up_update: FollowUpUpdate,
    repo: ApplicationRepository = Depends(get_repo),
    current_user: UserInDB = Depends(get_current_user)
):
    app = repo.get(application_id, str(current_user["_id"]))
    if not app:
        raise HTTPException(status_code=404, detail="Application not found or access denied")
        
    updated = repo.collection.find_one_and_update(
        {"_id": ObjectId(application_id), "user_id": current_user["_id"]},
        {"$set": {"follow_up_at": follow_up_update.follow_up_at, "updated_at": datetime.now()}},
        return_document=True
    )
    return updated
