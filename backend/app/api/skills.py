from fastapi import APIRouter, Depends, HTTPException, Query, status
from typing import Optional, List
from app.schemas.skill import SkillCreate, SkillResponse
from app.schemas.user_skill import UserSkillCreate, UserSkillUpdate, UserSkillResponse
from app.repositories.skill_repository import SkillRepository
from app.core.dependencies import get_current_user
from app.schemas.user import UserInDB
from app.db.database import get_db
from pymongo.database import Database

router = APIRouter()

def get_repo(db: Database = Depends(get_db)) -> SkillRepository:
    return SkillRepository(db)

# --- Global Skills ---

@router.get("")
def search_skills(
    q: str = "",
    limit: int = Query(20, le=100),
    repo: SkillRepository = Depends(get_repo)
):
    return repo.search_skills(q, limit)

@router.post("", status_code=status.HTTP_201_CREATED)
def create_skill(
    obj_in: SkillCreate,
    repo: SkillRepository = Depends(get_repo)
):
    return repo.get_or_create_skill(obj_in.name, obj_in.category)

# --- User Skills ---

@router.get("/me")
def list_my_skills(
    repo: SkillRepository = Depends(get_repo),
    current_user: UserInDB = Depends(get_current_user)
):
    return repo.list_user_skills(str(current_user["_id"]))

@router.post("/me", status_code=status.HTTP_201_CREATED)
def add_my_skill(
    obj_in: UserSkillCreate,
    repo: SkillRepository = Depends(get_repo),
    current_user: UserInDB = Depends(get_current_user)
):
    try:
        return repo.add_user_skill(str(current_user["_id"]), obj_in)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.patch("/me/{skill_id}")
def update_my_skill(
    skill_id: str,
    obj_in: UserSkillUpdate,
    repo: SkillRepository = Depends(get_repo),
    current_user: UserInDB = Depends(get_current_user)
):
    updated = repo.update_user_skill(str(current_user["_id"]), skill_id, obj_in)
    if not updated:
        raise HTTPException(status_code=404, detail="Skill not found in your profile")
    return updated

@router.delete("/me/{skill_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_my_skill(
    skill_id: str,
    repo: SkillRepository = Depends(get_repo),
    current_user: UserInDB = Depends(get_current_user)
):
    if not repo.delete_user_skill(str(current_user["_id"]), skill_id):
        raise HTTPException(status_code=404, detail="Skill not found in your profile")
    return None
