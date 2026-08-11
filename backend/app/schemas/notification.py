from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime
from enum import Enum
from .object_id import PyObjectId

class NotificationType(str, Enum):
    INTERVIEW_UPCOMING = "INTERVIEW_UPCOMING"
    INTERVIEW_TODAY = "INTERVIEW_TODAY"
    ASSESSMENT_UPCOMING = "ASSESSMENT_UPCOMING"
    ASSESSMENT_DUE = "ASSESSMENT_DUE"
    JOB_DEADLINE = "JOB_DEADLINE"
    PREPARATION_DUE = "PREPARATION_DUE"
    PREPARATION_OVERDUE = "PREPARATION_OVERDUE"
    APPLICATION_STATUS_CHANGED = "APPLICATION_STATUS_CHANGED"
    FOLLOW_UP_DUE = "FOLLOW_UP_DUE"
    SYSTEM = "SYSTEM"

class NotificationPriority(str, Enum):
    LOW = "LOW"
    NORMAL = "NORMAL"
    HIGH = "HIGH"
    URGENT = "URGENT"

class NotificationBase(BaseModel):
    user_id: PyObjectId
    type: NotificationType
    title: str
    message: str
    priority: NotificationPriority = NotificationPriority.NORMAL
    
    entity_type: Optional[str] = None
    entity_id: Optional[PyObjectId] = None
    
    is_read: bool = False
    read_at: Optional[datetime] = None
    expires_at: Optional[datetime] = None
    
    reminder_key: Optional[str] = None
    metadata: Optional[dict] = None

class NotificationCreate(NotificationBase):
    pass

class NotificationResponse(NotificationBase):
    id: PyObjectId = Field(alias="_id")
    created_at: datetime
    
    model_config = {
        "populate_by_name": True,
    }
