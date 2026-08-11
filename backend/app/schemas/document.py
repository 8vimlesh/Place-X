from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime
from .object_id import PyObjectId

class DocumentBase(BaseModel):
    user_id: PyObjectId
    application_id: Optional[PyObjectId] = None
    company_id: Optional[PyObjectId] = None
    job_id: Optional[PyObjectId] = None
    name: str
    document_type: str = "Other"
    file_name: Optional[str] = ""
    file_url: str
    file_size: Optional[int] = 0
    mime_type: Optional[str] = ""

class DocumentCreate(DocumentBase):
    pass

class DocumentResponse(DocumentBase):
    id: PyObjectId = Field(alias="_id")
    created_at: datetime
    updated_at: datetime

    model_config = {
        "populate_by_name": True,
    }
