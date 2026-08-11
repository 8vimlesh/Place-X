from pymongo.database import Database
from typing import Optional, List
from bson import ObjectId
from app.schemas.skill import SkillCreate
from app.schemas.user_skill import UserSkillCreate, UserSkillUpdate
from datetime import datetime, timezone
import re

class SkillRepository:
    def __init__(self, db: Database):
        self.skills = db.skills
        self.user_skills = db.user_skills
        
        # Ensure indexes
        self.skills.create_index("normalized_name", unique=True)
        self.user_skills.create_index([("user_id", 1), ("skill_id", 1)], unique=True)

    def _normalize(self, name: str) -> str:
        return name.strip().lower()

    # --- Global Skills ---

    def get_or_create_skill(self, name: str, category: str = "Other") -> dict:
        normalized = self._normalize(name)
        existing = self.skills.find_one({"normalized_name": normalized})
        if existing:
            return existing
            
        new_skill = {
            "name": name.strip(),
            "normalized_name": normalized,
            "category": category,
            "created_at": datetime.now(timezone.utc)
        }
        
        try:
            result = self.skills.insert_one(new_skill)
            new_skill["_id"] = result.inserted_id
            return new_skill
        except Exception:
            # Handle potential race condition on unique index
            return self.skills.find_one({"normalized_name": normalized})

    def search_skills(self, query: str = "", limit: int = 20) -> List[dict]:
        match_stage = {}
        if query:
            match_stage = {"name": re.compile(query, re.IGNORECASE)}
            
        cursor = self.skills.find(match_stage).sort("name", 1).limit(limit)
        return list(cursor)

    def get_skill(self, skill_id: str) -> Optional[dict]:
        try:
            return self.skills.find_one({"_id": ObjectId(skill_id)})
        except:
            return None

    # --- User Skills ---

    def list_user_skills(self, user_id: str) -> List[dict]:
        pipeline = [
            {"$match": {"user_id": ObjectId(user_id)}},
            {
                "$lookup": {
                    "from": "skills",
                    "localField": "skill_id",
                    "foreignField": "_id",
                    "as": "skill"
                }
            },
            {"$unwind": "$skill"},
            {"$sort": {"skill.name": 1}}
        ]
        return list(self.user_skills.aggregate(pipeline))

    def add_user_skill(self, user_id: str, obj_in: UserSkillCreate) -> dict:
        # Prevent duplicate skill for user
        existing = self.user_skills.find_one({
            "user_id": ObjectId(user_id), 
            "skill_id": ObjectId(obj_in.skill_id)
        })
        if existing:
            raise ValueError("You already have this skill added to your profile.")
            
        now = datetime.now(timezone.utc)
        new_user_skill = {
            "user_id": ObjectId(user_id),
            "skill_id": ObjectId(obj_in.skill_id),
            "proficiency": obj_in.proficiency,
            "years_of_experience": obj_in.years_of_experience,
            "created_at": now,
            "updated_at": now
        }
        
        result = self.user_skills.insert_one(new_user_skill)
        new_user_skill["_id"] = result.inserted_id
        return new_user_skill

    def update_user_skill(self, user_id: str, skill_id: str, obj_in: UserSkillUpdate) -> Optional[dict]:
        update_data = obj_in.model_dump(exclude_unset=True)
        update_data["updated_at"] = datetime.now(timezone.utc)
        
        result = self.user_skills.find_one_and_update(
            {"_id": ObjectId(skill_id), "user_id": ObjectId(user_id)},
            {"$set": update_data},
            return_document=True
        )
        return result

    def delete_user_skill(self, user_id: str, skill_id: str) -> bool:
        result = self.user_skills.delete_one({"_id": ObjectId(skill_id), "user_id": ObjectId(user_id)})
        return result.deleted_count > 0
