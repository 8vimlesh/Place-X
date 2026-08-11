from fastapi import APIRouter, Depends, HTTPException, Query, status
from typing import Optional
from app.schemas.interview import InterviewCreate, InterviewResponse
from app.repositories.interview_repository import InterviewRepository
from app.core.dependencies import get_current_user
from app.schemas.user import UserInDB
from app.db.database import get_db
from pymongo.database import Database
from datetime import datetime
from pydantic import BaseModel

router = APIRouter()

def get_repo(db: Database = Depends(get_db)) -> InterviewRepository:
    return InterviewRepository(db)

@router.post("", status_code=status.HTTP_201_CREATED)
def create_interview(
    obj_in: InterviewCreate,
    repo: InterviewRepository = Depends(get_repo),
    current_user: UserInDB = Depends(get_current_user)
):
    try:
        return repo.create(obj_in, str(current_user["_id"]))
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.get("/stats")
def get_interview_stats(
    repo: InterviewRepository = Depends(get_repo),
    current_user: UserInDB = Depends(get_current_user)
):
    return repo.get_stats(str(current_user["_id"]))

@router.get("")
def list_interviews(
    status: Optional[str] = None,
    result: Optional[str] = None,
    interview_type: Optional[str] = None,
    company_id: Optional[str] = None,
    application_id: Optional[str] = None,
    date_from: Optional[datetime] = None,
    date_to: Optional[datetime] = None,
    search: Optional[str] = None,
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100),
    repo: InterviewRepository = Depends(get_repo),
    current_user: UserInDB = Depends(get_current_user)
):
    skip = (page - 1) * limit
    items, total = repo.list(
        user_id=str(current_user["_id"]),
        status=status,
        result=result,
        interview_type=interview_type,
        company_id=company_id,
        application_id=application_id,
        date_from=date_from,
        date_to=date_to,
        search=search,
        skip=skip,
        limit=limit
    )
    
    return {
        "data": items,
        "pagination": {
            "page": page,
            "limit": limit,
            "total": total,
            "pages": max(1, (total + limit - 1) // limit)
        }
    }

@router.get("/{interview_id}")
def get_interview(
    interview_id: str,
    repo: InterviewRepository = Depends(get_repo),
    current_user: UserInDB = Depends(get_current_user)
):
    item = repo.get(interview_id, str(current_user["_id"]))
    if not item:
        raise HTTPException(status_code=404, detail="Interview not found or access denied")
    return item

class InterviewUpdate(BaseModel):
    status: Optional[str] = None
    result: Optional[str] = None
    notes: Optional[str] = None

@router.patch("/{interview_id}")
def update_interview(
    interview_id: str,
    update_data: InterviewUpdate,
    repo: InterviewRepository = Depends(get_repo),
    current_user: UserInDB = Depends(get_current_user)
):
    updated = repo.update(interview_id, str(current_user["_id"]), update_data.model_dump(exclude_unset=True))
    if not updated:
        raise HTTPException(status_code=404, detail="Interview not found or access denied")
    return updated

@router.delete("/{interview_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_interview(
    interview_id: str,
    repo: InterviewRepository = Depends(get_repo),
    current_user: UserInDB = Depends(get_current_user)
):
    if not repo.delete(interview_id, str(current_user["_id"])):
        raise HTTPException(status_code=404, detail="Interview not found or access denied")
    return None
