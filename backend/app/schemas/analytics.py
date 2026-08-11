from pydantic import BaseModel
from typing import List, Dict, Any, Optional

class AnalyticsSummary(BaseModel):
    total_applications: int
    active_applications: int
    shortlisted: int
    interviews: int
    selected: int
    rejected: int
    success_rate: Optional[float]
    interview_conversion: Optional[float]
    selection_rate: Optional[float]

class AnalyticsOverview(BaseModel):
    summary: AnalyticsSummary
    funnel: Dict[str, Any]
    status_distribution: List[Dict[str, Any]]
    application_trend: List[Dict[str, Any]]
    company_performance: List[Dict[str, Any]]
    role_performance: List[Dict[str, Any]]
    source_performance: List[Dict[str, Any]]
    job_type_performance: List[Dict[str, Any]]
    work_mode_performance: List[Dict[str, Any]]
    preparation: Dict[str, Any]
    skill_gaps: List[Dict[str, Any]]
    resume_usage: List[Dict[str, Any]]
    pipeline_health: Dict[str, Any]
