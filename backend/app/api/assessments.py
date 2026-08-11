from fastapi import APIRouter, Depends, HTTPException, Query, status
from typing import Optional
from app.schemas.assessment import AssessmentCreate, AssessmentResponse
from app.repositories.assessment_repository import AssessmentRepository
from app.core.dependencies import get_current_user
from app.schemas.user import UserInDB
from app.db.database import get_db
from pymongo.database import Database
from datetime import datetime
from pydantic import BaseModel

router = APIRouter()

def get_repo(db: Database = Depends(get_db)) -> AssessmentRepository:
    return AssessmentRepository(db)

@router.post("", status_code=status.HTTP_201_CREATED)
def create_assessment(
    obj_in: AssessmentCreate,
    repo: AssessmentRepository = Depends(get_repo),
    current_user: UserInDB = Depends(get_current_user)
):
    try:
        return repo.create(obj_in, str(current_user["_id"]))
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.get("/stats")
def get_assessment_stats(
    repo: AssessmentRepository = Depends(get_repo),
    current_user: UserInDB = Depends(get_current_user)
):
    return repo.get_stats(str(current_user["_id"]))

@router.get("")
def list_assessments(
    status: Optional[str] = None,
    result: Optional[str] = None,
    assessment_type: Optional[str] = None,
    company_id: Optional[str] = None,
    application_id: Optional[str] = None,
    date_from: Optional[datetime] = None,
    date_to: Optional[datetime] = None,
    search: Optional[str] = None,
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100),
    repo: AssessmentRepository = Depends(get_repo),
    current_user: UserInDB = Depends(get_current_user)
):
    skip = (page - 1) * limit
    items, total = repo.list(
        user_id=str(current_user["_id"]),
        status=status,
        result=result,
        assessment_type=assessment_type,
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

@router.get("/{assessment_id}")
def get_assessment(
    assessment_id: str,
    repo: AssessmentRepository = Depends(get_repo),
    current_user: UserInDB = Depends(get_current_user)
):
    item = repo.get(assessment_id, str(current_user["_id"]))
    if not item:
        raise HTTPException(status_code=404, detail="Assessment not found or access denied")
    return item

class AssessmentUpdate(BaseModel):
    status: Optional[str] = None
    result: Optional[str] = None
    score: Optional[str] = None
    notes: Optional[str] = None

@router.patch("/{assessment_id}")
def update_assessment(
    assessment_id: str,
    update_data: AssessmentUpdate,
    repo: AssessmentRepository = Depends(get_repo),
    current_user: UserInDB = Depends(get_current_user)
):
    updated = repo.update(assessment_id, str(current_user["_id"]), update_data.model_dump(exclude_unset=True))
    if not updated:
        raise HTTPException(status_code=404, detail="Assessment not found or access denied")
    return updated

@router.delete("/{assessment_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_assessment(
    assessment_id: str,
    repo: AssessmentRepository = Depends(get_repo),
    current_user: UserInDB = Depends(get_current_user)
):
    if not repo.delete(assessment_id, str(current_user["_id"])):
        raise HTTPException(status_code=404, detail="Assessment not found or access denied")
    return None
