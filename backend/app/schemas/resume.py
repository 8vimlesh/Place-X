from pydantic import BaseModel, Field
from typing import Optional, List, Dict
from datetime import datetime
from .object_id import PyObjectId

class ResumeContact(BaseModel):
    email: Optional[str] = ""
    phone: Optional[str] = ""
    linkedin: Optional[str] = ""
    github: Optional[str] = ""
    portfolio: Optional[str] = ""
    location: Optional[str] = ""

class ResumeEducation(BaseModel):
    institution: str
    degree: str
    field_of_study: Optional[str] = ""
    start_date: Optional[str] = ""
    end_date: Optional[str] = ""
    gpa: Optional[str] = ""
    description: Optional[str] = ""
    is_hidden: bool = False

class ResumeExperience(BaseModel):
    company: str
    title: str
    location: Optional[str] = ""
    start_date: Optional[str] = ""
    end_date: Optional[str] = ""
    is_current: bool = False
    description: str = "" # bullet points
    is_hidden: bool = False

class ResumeProject(BaseModel):
    name: str
    description: str = ""
    technologies: List[str] = []
    link: Optional[str] = ""
    start_date: Optional[str] = ""
    end_date: Optional[str] = ""
    is_hidden: bool = False

class ResumeCertification(BaseModel):
    name: str
    issuer: str
    date: Optional[str] = ""
    link: Optional[str] = ""
    is_hidden: bool = False

class ResumeBase(BaseModel):
    user_id: PyObjectId
    name: str
    target_role: Optional[str] = ""
    
    # Structured Data
    summary: Optional[str] = ""
    contact: Optional[ResumeContact] = None
    education: List[ResumeEducation] = []
    experience: List[ResumeExperience] = []
    projects: List[ResumeProject] = []
    skills: List[str] = []
    certifications: List[ResumeCertification] = []
    achievements: List[str] = []
    activities: List[str] = []

    # File fields for uploaded non-structured resumes
    file_url: Optional[str] = ""
    file_name: Optional[str] = ""
    file_size: Optional[int] = 0
    mime_type: Optional[str] = ""

    # Versioning
    version: int = 1
    parent_id: Optional[PyObjectId] = None # if tailored from another resume
    
    is_default: bool = False
    is_archived: bool = False
    archived_at: Optional[datetime] = None

class ResumeCreate(ResumeBase):
    pass

class ResumeResponse(ResumeBase):
    id: PyObjectId = Field(alias="_id")
    created_at: datetime
    updated_at: datetime

    model_config = {
        "populate_by_name": True,
    }
