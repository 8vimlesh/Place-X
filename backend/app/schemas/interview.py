from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime
from .object_id import PyObjectId

class InterviewBase(BaseModel):
    application_id: PyObjectId
    user_id: PyObjectId
    round_number: int = 1
    round_name: str
    interview_type: str = "Technical"
    scheduled_at: datetime
    duration_minutes: Optional[int] = None
    interviewer: Optional[str] = ""
    meeting_url: Optional[str] = ""
    location: Optional[str] = ""
    status: str = "Scheduled"
    result: str = "Pending"
    notes: Optional[str] = ""

class InterviewCreate(BaseModel):
    application_id: PyObjectId
    round_number: int = 1
    round_name: str
    interview_type: str = "Technical"
    scheduled_at: datetime
    duration_minutes: Optional[int] = None
    interviewer: Optional[str] = ""
    meeting_url: Optional[str] = ""
    location: Optional[str] = ""
    status: str = "Scheduled"
    result: str = "Pending"
    notes: Optional[str] = ""

class InterviewResponse(InterviewBase):
    id: PyObjectId = Field(alias="_id")
    created_at: datetime
    updated_at: datetime

    model_config = {
        "populate_by_name": True,
    }
