from pydantic import BaseModel
from typing import Optional

class CompanyNoteCreate(BaseModel):
    content: str

class CompanyNoteResponse(BaseModel):
    id: str
    user_id: str
    company_id: str
    content: str
    created_at: str
    updated_at: str
