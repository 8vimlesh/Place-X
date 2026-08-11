from pydantic import BaseModel, Field, ConfigDict
from typing import Optional, Dict, Any
from datetime import datetime
from .object_id import PyObjectId

class AIHistoryBase(BaseModel):
    user_id: str = Field(...)
    operation: str = Field(...)
    entity_id: Optional[str] = None # e.g., job_id, resume_id, interview_id
    model_used: str = Field(...)
    prompt_version: str = Field(...)
    created_at: datetime = Field(default_factory=datetime.utcnow)

class AIHistoryCreate(AIHistoryBase):
    # Depending on privacy needs, we might choose NOT to store full inputs/outputs,
    # or just store summarized metadata. We'll stick to metadata.
    pass

class AIHistoryResponse(AIHistoryBase):
    id: PyObjectId = Field(default_factory=PyObjectId, alias="_id")

    model_config = ConfigDict(
        populate_by_name=True,
        arbitrary_types_allowed=True,
        json_encoders={PyObjectId: str}
    )
