from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime
from .object_id import PyObjectId

class PreparationTaskBase(BaseModel):
    user_id: PyObjectId
    application_id: Optional[PyObjectId] = None
    job_id: Optional[PyObjectId] = None
    company_id: Optional[PyObjectId] = None
    skill_id: Optional[PyObjectId] = None
    title: str
    description: Optional[str] = ""
    category: str = "Other"
    priority: str = "Medium"
    status: str = "Todo"
    deadline: Optional[datetime] = None
    completed_at: Optional[datetime] = None

class PreparationTaskCreate(BaseModel):
    application_id: Optional[PyObjectId] = None
    job_id: Optional[PyObjectId] = None
    company_id: Optional[PyObjectId] = None
    skill_id: Optional[PyObjectId] = None
    title: str
    description: Optional[str] = ""
    category: str = "Other"
    priority: str = "Medium"
    status: str = "Todo"
    deadline: Optional[datetime] = None
    completed_at: Optional[datetime] = None

class PreparationTaskResponse(PreparationTaskBase):
    id: PyObjectId = Field(alias="_id")
    created_at: datetime
    updated_at: datetime

    model_config = {
        "populate_by_name": True,
    }
