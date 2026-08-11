from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime
from .object_id import PyObjectId

class AssessmentBase(BaseModel):
    application_id: PyObjectId
    user_id: PyObjectId
    title: str
    assessment_type: str = "Other"
    platform: Optional[str] = ""
    scheduled_at: Optional[datetime] = None
    deadline: Optional[datetime] = None
    duration_minutes: Optional[int] = None
    assessment_url: Optional[str] = ""
    score: Optional[float] = None
    result: str = "Pending"
    status: str = "Upcoming"
    notes: Optional[str] = ""

class AssessmentCreate(AssessmentBase):
    pass

class AssessmentResponse(AssessmentBase):
    id: PyObjectId = Field(alias="_id")
    created_at: datetime
    updated_at: datetime

    model_config = {
        "populate_by_name": True,
    }
