from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime
from .object_id import PyObjectId

class UserSkillBase(BaseModel):
    user_id: PyObjectId
    skill_id: PyObjectId
    proficiency: str = "Beginner"
    years_of_experience: Optional[float] = None

class UserSkillCreate(BaseModel):
    skill_id: PyObjectId
    proficiency: str = "Beginner"
    years_of_experience: Optional[float] = None

class UserSkillUpdate(BaseModel):
    proficiency: Optional[str] = None
    years_of_experience: Optional[float] = None

class UserSkillResponse(UserSkillBase):
    id: PyObjectId = Field(alias="_id")
    created_at: datetime
    updated_at: datetime

    model_config = {
        "populate_by_name": True,
    }
