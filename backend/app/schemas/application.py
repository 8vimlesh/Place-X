from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime
from .object_id import PyObjectId

class Referral(BaseModel):
    name: Optional[str] = ""
    contact: Optional[str] = ""

class ApplicationBase(BaseModel):
    user_id: PyObjectId
    job_id: PyObjectId
    company_id: PyObjectId
    resume_id: Optional[PyObjectId] = None
    applied_date: datetime
    status: str = "Applied"
    source: str = "Other"
    referral: Referral = Referral()
    notes: Optional[str] = ""
    follow_up_at: Optional[datetime] = None

class ApplicationCreate(BaseModel):
    job_id: PyObjectId
    resume_id: Optional[PyObjectId] = None
    status: str = "Applied"
    source: str = "Other"
    referral: Referral = Referral()
    notes: Optional[str] = ""
    follow_up_at: Optional[datetime] = None

class ApplicationResponse(ApplicationBase):
    id: PyObjectId = Field(alias="_id")
    created_at: datetime
    updated_at: datetime

    model_config = {
        "populate_by_name": True,
    }

class ApplicationStatusHistoryBase(BaseModel):
    application_id: PyObjectId
    user_id: PyObjectId
    old_status: str
    new_status: str
    note: Optional[str] = ""
    changed_at: datetime

class ApplicationStatusHistoryResponse(ApplicationStatusHistoryBase):
    id: PyObjectId = Field(alias="_id")

    model_config = {
        "populate_by_name": True,
    }
