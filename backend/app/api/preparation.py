from fastapi import APIRouter, Depends, HTTPException, Query, status
from typing import Optional
from app.schemas.preparation import PreparationTaskCreate
from app.repositories.preparation_repository import PreparationRepository
from app.core.dependencies import get_current_user
from app.schemas.user import UserInDB
from app.db.database import get_db
from pymongo.database import Database
from datetime import datetime
from pydantic import BaseModel

router = APIRouter()

def get_repo(db: Database = Depends(get_db)) -> PreparationRepository:
    return PreparationRepository(db)

@router.get("/overview")
def get_preparation_overview(
    repo: PreparationRepository = Depends(get_repo),
    current_user: UserInDB = Depends(get_current_user)
):
    return repo.get_overview(str(current_user["_id"]))

@router.post("/tasks", status_code=status.HTTP_201_CREATED)
def create_task(
    obj_in: PreparationTaskCreate,
    repo: PreparationRepository = Depends(get_repo),
    current_user: UserInDB = Depends(get_current_user)
):
    try:
        return repo.create(obj_in, str(current_user["_id"]))
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.get("/tasks")
def list_tasks(
    status: Optional[str] = None,
    priority: Optional[str] = None,
    category: Optional[str] = None,
    company_id: Optional[str] = None,
    application_id: Optional[str] = None,
    skill_id: Optional[str] = None,
    search: Optional[str] = None,
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100),
    repo: PreparationRepository = Depends(get_repo),
    current_user: UserInDB = Depends(get_current_user)
):
    skip = (page - 1) * limit
    items, total = repo.list(
        user_id=str(current_user["_id"]),
        status=status,
        priority=priority,
        category=category,
        company_id=company_id,
        application_id=application_id,
        skill_id=skill_id,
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

@router.get("/tasks/{task_id}")
def get_task(
    task_id: str,
    repo: PreparationRepository = Depends(get_repo),
    current_user: UserInDB = Depends(get_current_user)
):
    item = repo.get(task_id, str(current_user["_id"]))
    if not item:
        raise HTTPException(status_code=404, detail="Task not found or access denied")
    return item

class PreparationTaskUpdate(BaseModel):
    status: Optional[str] = None
    priority: Optional[str] = None
    title: Optional[str] = None
    description: Optional[str] = None
    deadline: Optional[datetime] = None

@router.patch("/tasks/{task_id}")
def update_task(
    task_id: str,
    update_data: PreparationTaskUpdate,
    repo: PreparationRepository = Depends(get_repo),
    current_user: UserInDB = Depends(get_current_user)
):
    updated = repo.update(task_id, str(current_user["_id"]), update_data.model_dump(exclude_unset=True))
    if not updated:
        raise HTTPException(status_code=404, detail="Task not found or access denied")
    return updated

@router.delete("/tasks/{task_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_task(
    task_id: str,
    repo: PreparationRepository = Depends(get_repo),
    current_user: UserInDB = Depends(get_current_user)
):
    if not repo.delete(task_id, str(current_user["_id"])):
        raise HTTPException(status_code=404, detail="Task not found or access denied")
    return None
