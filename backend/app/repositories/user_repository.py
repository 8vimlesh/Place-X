from pymongo.database import Database
from typing import Optional
from bson import ObjectId
from app.schemas.user import UserInDB, UserCreate
from datetime import datetime, timezone
from app.core.security import get_password_hash

class UserRepository:
    def __init__(self, db: Database):
        self.collection = db.users

    def get_by_email(self, email: str) -> Optional[UserInDB]:
        user_data = self.collection.find_one({"email": email.lower()})
        if user_data:
            return UserInDB(**user_data)
        return None

    def get_by_id(self, user_id: str) -> Optional[UserInDB]:
        try:
            obj_id = ObjectId(user_id)
        except Exception:
            return None
        user_data = self.collection.find_one({"_id": obj_id})
        if user_data:
            return UserInDB(**user_data)
        return None

    def create(self, user_in: UserCreate) -> UserInDB:
        user_dict = user_in.model_dump()
        password = user_dict.pop("password")
        user_dict["password_hash"] = get_password_hash(password)
        user_dict["email"] = user_dict["email"].lower()
        
        now = datetime.now(timezone.utc)
        user_dict["created_at"] = now
        user_dict["updated_at"] = now
        
        result = self.collection.insert_one(user_dict)
        user_dict["_id"] = result.inserted_id
        return UserInDB(**user_dict)

    def update(self, user_id: str, update_data: dict) -> Optional[UserInDB]:
        update_data["updated_at"] = datetime.now(timezone.utc)
        result = self.collection.find_one_and_update(
            {"_id": ObjectId(user_id)},
            {"$set": update_data},
            return_document=True
        )
        if result:
            return UserInDB(**result)
        return None
