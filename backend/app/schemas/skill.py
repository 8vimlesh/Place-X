from pydantic import BaseModel, Field
from datetime import datetime
from .object_id import PyObjectId

class SkillBase(BaseModel):
    name: str
    category: str = "Other"

class SkillCreate(SkillBase):
    pass

class SkillResponse(SkillBase):
    id: PyObjectId = Field(alias="_id")
    created_at: datetime

    model_config = {
        "populate_by_name": True,
    }
