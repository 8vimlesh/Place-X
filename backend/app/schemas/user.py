from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List
from datetime import datetime
from .object_id import PyObjectId

class UserSkill(BaseModel):
    skill_id: PyObjectId
    proficiency: str
    years_of_experience: Optional[int] = None

class JobPreferences(BaseModel):
    preferred_roles: List[str] = []
    preferred_locations: List[str] = []
    job_types: List[str] = []
    work_modes: List[str] = []
    minimum_salary: Optional[int] = None
    skills: List[str] = []

class UserBase(BaseModel):
    name: str
    email: EmailStr
    phone: Optional[str] = ""
    college: Optional[str] = ""
    branch: Optional[str] = ""
    graduation_year: Optional[int] = None
    cgpa: Optional[float] = None
    profile_image: Optional[str] = ""
    bio: Optional[str] = ""
    skills: List[UserSkill] = []
    preferences: JobPreferences = JobPreferences()

    def __getitem__(self, item):
        if item == "_id":
            return getattr(self, "id", getattr(self, "_id", None))
        return getattr(self, item)

class UserCreate(UserBase):
    password: str

class UserInDB(UserBase):
    id: PyObjectId = Field(default_factory=PyObjectId, alias="_id")
    password_hash: str
    created_at: datetime
    updated_at: datetime

class UserResponse(UserBase):
    id: PyObjectId = Field(alias="_id")
    created_at: datetime
    updated_at: datetime

    model_config = {
        "populate_by_name": True,
        "json_schema_extra": {
            "example": {
                "name": "Jane Doe",
                "email": "jane@example.com",
            }
        }
    }
