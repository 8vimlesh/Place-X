from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime
from .object_id import PyObjectId

class CompanyBase(BaseModel):
    name: str
    logo_url: Optional[str] = ""
    website_url: Optional[str] = ""
    linkedin_url: Optional[str] = ""
    industry: Optional[str] = ""
    company_type: str = "Other"
    headquarters: Optional[str] = ""
    locations: List[str] = []
    description: Optional[str] = ""
    employee_count: Optional[int] = None

class CompanyCreate(CompanyBase):
    pass

class CompanyResponse(CompanyBase):
    id: PyObjectId = Field(alias="_id")
    created_at: datetime
    updated_at: datetime

    model_config = {
        "populate_by_name": True,
    }
