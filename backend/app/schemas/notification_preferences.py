from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime
from .object_id import PyObjectId

class NotificationPreferencesBase(BaseModel):
    user_id: PyObjectId
    
    interview_reminders: bool = True
    assessment_reminders: bool = True
    job_deadline_reminders: bool = True
    preparation_reminders: bool = True
    status_change_notifications: bool = True
    follow_up_reminders: bool = True
    
    in_app_enabled: bool = True
    email_enabled: bool = False

class NotificationPreferencesCreate(NotificationPreferencesBase):
    pass

class NotificationPreferencesUpdate(BaseModel):
    interview_reminders: Optional[bool] = None
    assessment_reminders: Optional[bool] = None
    job_deadline_reminders: Optional[bool] = None
    preparation_reminders: Optional[bool] = None
    status_change_notifications: Optional[bool] = None
    follow_up_reminders: Optional[bool] = None
    in_app_enabled: Optional[bool] = None
    email_enabled: Optional[bool] = None

class NotificationPreferencesResponse(NotificationPreferencesBase):
    id: PyObjectId = Field(alias="_id")
    created_at: datetime
    updated_at: datetime
    
    model_config = {
        "populate_by_name": True,
    }
