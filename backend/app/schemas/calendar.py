from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime
from enum import Enum

class CalendarEventType(str, Enum):
    INTERVIEW = "INTERVIEW"
    ASSESSMENT = "ASSESSMENT"
    JOB_DEADLINE = "JOB_DEADLINE"
    PREPARATION_TASK = "PREPARATION_TASK"
    FOLLOW_UP = "FOLLOW_UP"

class CalendarEvent(BaseModel):
    id: str = Field(..., description="A unique stable id combining type and entity id, e.g. 'interview:60b5...'")
    type: CalendarEventType
    title: str
    start: datetime
    end: Optional[datetime] = None
    all_day: bool = False
    entity_id: str
    company: Optional[str] = None
    job: Optional[str] = None
    status: Optional[str] = None

class CalendarResponse(BaseModel):
    events: List[CalendarEvent]
