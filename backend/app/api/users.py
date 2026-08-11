from fastapi import APIRouter, Depends, HTTPException, status
from typing import Dict, Any, List
from app.schemas.user import UserInDB, UserResponse, JobPreferences
from app.core.dependencies import get_current_user
from app.repositories.user_repository import UserRepository
from app.repositories.job_repository import JobRepository
from app.db.database import get_db
from pymongo.database import Database
from pydantic import BaseModel

router = APIRouter()

class UserUpdate(BaseModel):
    name: str = None
    phone: str = None
    college: str = None
    branch: str = None
    graduation_year: int = None
    cgpa: float = None
    bio: str = None
    profile_image: str = None

@router.patch("/me", response_model=UserResponse)
def update_current_user(
    update_data: UserUpdate,
    current_user: UserInDB = Depends(get_current_user),
    db: Database = Depends(get_db)
):
    repo = UserRepository(db)
    # Remove none values
    update_dict = {k: v for k, v in update_data.model_dump().items() if v is not None}
    if not update_dict:
        return current_user
        
    updated_user = repo.update(str(current_user.id), update_dict)
    if not updated_user:
        raise HTTPException(status_code=404, detail="User not found")
        
    return updated_user

@router.patch("/me/job-preferences", response_model=UserResponse)
def update_job_preferences(
    preferences: JobPreferences,
    current_user: UserInDB = Depends(get_current_user),
    db: Database = Depends(get_db)
):
    repo = UserRepository(db)
    updated_user = repo.update(str(current_user.id), {"preferences": preferences.model_dump()})
    if not updated_user:
        raise HTTPException(status_code=404, detail="User not found")
    return updated_user

@router.get("/me/saved-jobs")
def get_saved_jobs(
    current_user: UserInDB = Depends(get_current_user),
    db: Database = Depends(get_db)
):
    job_repo = JobRepository(db)
    saved = job_repo.get_saved_jobs(str(current_user.id))
    return saved
