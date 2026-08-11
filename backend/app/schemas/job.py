from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime
from .object_id import PyObjectId

class JobSkill(BaseModel):
    skill_id: PyObjectId
    name: str
    required_level: str
    is_required: bool = True

class JobBase(BaseModel):
    company_id: PyObjectId
    title: str
    job_code: Optional[str] = ""
    department: Optional[str] = ""
    job_type: str = "Full Time"
    work_mode: str = "On-site"
    locations: List[str] = []
    description: Optional[str] = ""
    application_url: Optional[str] = ""
    ctc: Optional[str] = ""
    salary_min: Optional[int] = None
    salary_max: Optional[int] = None
    stipend: Optional[int] = None
    experience_required: Optional[str] = ""
    minimum_cgpa: Optional[float] = None
    graduation_year: Optional[int] = None
    eligible_branches: List[str] = []
    eligibility_criteria: Optional[str] = ""
    application_deadline: Optional[datetime] = None
    skills: List[JobSkill] = []
    # Normalized fields for search/duplicates
    normalized_title: Optional[str] = ""
    normalized_company_name: Optional[str] = ""
    normalized_location: Optional[str] = ""

    # External source fields
    source: str = "Place X"
    external_url: Optional[str] = ""
    external_job_id: Optional[str] = ""
    
    is_archived: bool = False

class JobCreate(JobBase):
    pass

class JobResponse(JobBase):
    id: PyObjectId = Field(alias="_id")
    created_at: datetime
    updated_at: datetime
    company: Optional[dict] = None # Added for populated company data

    model_config = {
        "populate_by_name": True,
    }

class JobEligibilityStatus(BaseModel):
    status: str # "Eligible", "Possibly Eligible", "Not Eligible", "Unknown"
    details: List[str]

class JobSkillMatchSummary(BaseModel):
    strong_coverage: int
    partial_coverage: int
    missing: int
    matched_skills: List[str]
    missing_skills: List[str]

class JobApplicationIntelligence(BaseModel):
    applied: bool
    status: Optional[str] = None
    application_id: Optional[PyObjectId] = None
    applied_at: Optional[datetime] = None

class JobIntelligenceResponse(BaseModel):
    eligibility: JobEligibilityStatus
    skill_match: JobSkillMatchSummary
    application_status: JobApplicationIntelligence
    relevance_score: int
    relevance_reasons: List[str]
    deadline_status: str # "Active", "Closing Soon", "Expired"
