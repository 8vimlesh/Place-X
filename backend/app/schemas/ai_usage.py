from pydantic import BaseModel, Field, ConfigDict
from datetime import datetime
from .object_id import PyObjectId

class AIUsageBase(BaseModel):
    user_id: str = Field(...)
    operation: str = Field(...) # e.g., JOB_ANALYSIS
    requests: int = Field(default=1)
    date: str = Field(...) # YYYY-MM-DD format for easy daily tracking

class AIUsageCreate(AIUsageBase):
    pass

class AIUsageResponse(AIUsageBase):
    id: PyObjectId = Field(default_factory=PyObjectId, alias="_id")

    model_config = ConfigDict(
        populate_by_name=True,
        arbitrary_types_allowed=True,
        json_encoders={PyObjectId: str}
    )
