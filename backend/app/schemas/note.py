from pydantic import BaseModel, Field
from datetime import datetime
from .object_id import PyObjectId

class ApplicationNoteBase(BaseModel):
    application_id: PyObjectId
    user_id: PyObjectId
    content: str

class ApplicationNoteCreate(ApplicationNoteBase):
    pass

class ApplicationNoteResponse(ApplicationNoteBase):
    id: PyObjectId = Field(alias="_id")
    created_at: datetime
    updated_at: datetime

    model_config = {
        "populate_by_name": True,
    }
