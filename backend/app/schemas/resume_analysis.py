from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any
from datetime import datetime
from .object_id import PyObjectId

class ATSScoreBreakdown(BaseModel):
    overall: int
    keywords: int
    skills: int
    experience: int
    structure: int
    readability: int

class ResumeSuggestion(BaseModel):
    section: str
    original_text: str
    suggested_text: str
    reason: str
    status: str = "pending" # pending, accepted, rejected

class ResumeAnalysisBase(BaseModel):
    user_id: PyObjectId
    resume_id: PyObjectId
    resume_version: int
    job_id: PyObjectId
    job_version: int = 1
    
    algorithm_version: str = "V1"
    
    scores: ATSScoreBreakdown
    
    matched_keywords: List[str] = []
    missing_keywords: List[str] = []
    issues: List[str] = []
    recommendations: List[str] = []

class ResumeAnalysisCreate(ResumeAnalysisBase):
    pass

class ResumeAnalysisResponse(ResumeAnalysisBase):
    id: PyObjectId = Field(alias="_id")
    created_at: datetime
    updated_at: datetime

    model_config = {
        "populate_by_name": True,
    }
