from pydantic import BaseModel, Field
from typing import List, Optional, Any
from datetime import datetime
from app.schemas.object_id import PyObjectId

class DashboardGreeting(BaseModel):
    name: str

class DashboardSnapshot(BaseModel):
    applications: int
    shortlisted: int
    interviews: int
    selected: int
    shortlist_rate: float
    interview_rate: float
    selection_rate: float

class AttentionRequiredItem(BaseModel):
    id: str
    type: str  # "INTERVIEW", "ASSESSMENT", "PREPARATION_TASK", "FOLLOW_UP", "JOB_DEADLINE"
    title: str
    company_name: Optional[str] = None
    role: Optional[str] = None
    due_date: datetime
    message: str

class TodayScheduleItem(BaseModel):
    id: str
    type: str
    title: str
    company_name: Optional[str] = None
    role: Optional[str] = None
    start_date: datetime
    end_date: Optional[datetime] = None
    all_day: bool = False

class ActiveApplicationItem(BaseModel):
    id: PyObjectId
    company_name: str
    role: str
    status: str
    next_activity: Optional[str] = None
    updated_at: datetime

class PipelineMiniView(BaseModel):
    Interested: int = 0
    Applied: int = 0
    Assessment: int = 0
    Shortlisted: int = 0
    Interview: int = 0
    Selected: int = 0

class UpcomingEventItem(BaseModel):
    id: str
    type: str
    title: str
    company_name: Optional[str] = None
    role: Optional[str] = None
    date: datetime

class PreparationProgress(BaseModel):
    completed_tasks: int
    total_tasks: int
    progress_percentage: int
    high_priority_count: int
    due_soon_count: int
    overdue_count: int

class PriorityPreparationTask(BaseModel):
    id: PyObjectId
    title: str
    priority: str
    company_name: Optional[str] = None
    due_date: Optional[datetime] = None

class SkillReadiness(BaseModel):
    strong_coverage: int
    partial_coverage: int
    missing: int
    top_skill_gaps: List[str]

class RecentActivityItem(BaseModel):
    id: str
    type: str # "APPLICATION_CREATED", "STATUS_CHANGED", "ASSESSMENT_COMPLETED", "INTERVIEW_COMPLETED", "PREPARATION_COMPLETED", "RESUME_UPLOADED"
    title: str
    description: Optional[str] = None
    date: datetime

class NotificationPreview(BaseModel):
    id: PyObjectId
    title: str
    message: str
    type: str
    created_at: datetime
    read: bool

class SavedJobItem(BaseModel):
    id: PyObjectId
    company_name: str
    role: str
    deadline: Optional[datetime] = None

class RecommendedOpportunityItem(BaseModel):
    id: PyObjectId
    company_name: str
    role: str
    match_reason: str

class DeadlineWatchItem(BaseModel):
    id: str
    type: str
    title: str
    company_name: Optional[str] = None
    date: datetime

class PlacementInsight(BaseModel):
    title: str
    message: str

class DashboardOverview(BaseModel):
    greeting: DashboardGreeting
    snapshot: DashboardSnapshot
    attention_required: List[AttentionRequiredItem]
    today_schedule: List[TodayScheduleItem]
    active_applications: List[ActiveApplicationItem]
    pipeline: PipelineMiniView
    upcoming: List[UpcomingEventItem]
    preparation: PreparationProgress
    priority_preparation_tasks: List[PriorityPreparationTask]
    skills: SkillReadiness
    recent_activity: List[RecentActivityItem]
    notifications: List[NotificationPreview]
    saved_jobs: List[SavedJobItem]
    opportunities: List[RecommendedOpportunityItem]
    deadlines: List[DeadlineWatchItem]
    insight: Optional[PlacementInsight] = None
