from pymongo.database import Database
from typing import Optional, List
from bson import ObjectId
from app.schemas.resume import ResumeCreate
from datetime import datetime, timezone
import re

class ResumeRepository:
    def __init__(self, db: Database):
        self.collection = db.resumes
        self.applications = db.applications
        self.jobs = db.jobs
        self.companies = db.companies
        
        # Ensure indexes
        self.collection.create_index([("user_id", 1), ("is_default", 1)])
        self.collection.create_index([("user_id", 1), ("created_at", -1)])

    def get(self, resume_id: str, user_id: str) -> Optional[dict]:
        try:
            return self.collection.find_one({"_id": ObjectId(resume_id), "user_id": ObjectId(user_id)})
        except:
            return None

    def list(self, user_id: str) -> List[dict]:
        cursor = self.collection.find({"user_id": ObjectId(user_id)}).sort("created_at", -1)
        return list(cursor)

    def create(self, user_id: str, obj_in: ResumeCreate) -> dict:
        data = obj_in.model_dump()
        u_id = ObjectId(user_id)
        data["user_id"] = u_id
        
        now = datetime.now(timezone.utc)
        data["created_at"] = now
        data["updated_at"] = now
        
        # Determine version by counting existing resumes with same base name
        base_name = data.get("name", "Resume").strip()
        count = self.collection.count_documents({
            "user_id": u_id,
            "name": re.compile(f"^{re.escape(base_name)}$", re.IGNORECASE)
        })
        data["version"] = count + 1
        
        # If it's the first resume or they marked it default, manage default state
        has_resumes = self.collection.count_documents({"user_id": u_id}) > 0
        
        if not has_resumes or data.get("is_default"):
            data["is_default"] = True
            # unset others
            if has_resumes:
                self.collection.update_many(
                    {"user_id": u_id, "is_default": True},
                    {"$set": {"is_default": False}}
                )
        
        result = self.collection.insert_one(data)
        data["_id"] = result.inserted_id
        return data

    def update_default(self, resume_id: str, user_id: str) -> bool:
        try:
            r_id = ObjectId(resume_id)
            u_id = ObjectId(user_id)
            
            # verify exists and is not archived
            target = self.collection.find_one({"_id": r_id, "user_id": u_id, "is_archived": {"$ne": True}})
            if not target:
                return False
                
            # Unset current default
            self.collection.update_many(
                {"user_id": u_id, "is_default": True},
                {"$set": {"is_default": False}}
            )
            
            # Set new default
            result = self.collection.update_one(
                {"_id": r_id},
                {"$set": {"is_default": True, "updated_at": datetime.now(timezone.utc)}}
            )
            return result.modified_count > 0
        except Exception:
            return False

    def delete(self, resume_id: str, user_id: str) -> dict:
        """
        Returns a dict: {"success": bool, "action": "deleted"|"archived", "message": str}
        """
        try:
            r_id = ObjectId(resume_id)
            u_id = ObjectId(user_id)
            
            # check if linked to applications
            linked_apps = self.applications.count_documents({"resume_id": r_id, "user_id": u_id})
            
            if linked_apps > 0:
                # Archive instead
                now = datetime.now(timezone.utc)
                self.collection.update_one(
                    {"_id": r_id, "user_id": u_id},
                    {"$set": {
                        "is_archived": True,
                        "archived_at": now,
                        "is_default": False,
                        "updated_at": now
                    }}
                )
                
                # Check if we need to promote a new default? Just leave none if archived default
                return {"success": True, "action": "archived", "message": f"Resume archived because it is linked to {linked_apps} applications."}
                
            else:
                # Safe to delete
                result = self.collection.delete_one({"_id": r_id, "user_id": u_id})
                if result.deleted_count > 0:
                    return {"success": True, "action": "deleted", "message": "Resume deleted permanently."}
                return {"success": False, "action": "none", "message": "Resume not found."}
        except Exception as e:
            return {"success": False, "action": "error", "message": str(e)}
            
    def get_usage(self, resume_id: str, user_id: str) -> List[dict]:
        try:
            pipeline = [
                {"$match": {"resume_id": ObjectId(resume_id), "user_id": ObjectId(user_id)}},
                {"$lookup": {"from": "companies", "localField": "company_id", "foreignField": "_id", "as": "company"}},
                {"$unwind": {"path": "$company", "preserveNullAndEmptyArrays": True}},
                {"$lookup": {"from": "jobs", "localField": "job_id", "foreignField": "_id", "as": "job"}},
                {"$unwind": {"path": "$job", "preserveNullAndEmptyArrays": True}},
                {"$sort": {"applied_date": -1, "created_at": -1}},
                {"$project": {
                    "company_name": "$company.name",
                    "job_title": "$job.title",
                    "applied_date": 1,
                    "status": 1
                }}
            ]
            
            cursor = self.applications.aggregate(pipeline)
            return list(cursor)
        except Exception:
            return []

    def get_history(self, name: str, user_id: str) -> List[dict]:
        """Get all versions of a resume by its exact name."""
        try:
            cursor = self.collection.find({
                "user_id": ObjectId(user_id),
                "name": re.compile(f"^{re.escape(name.strip())}$", re.IGNORECASE)
            }).sort("version", -1)
            
            # Fetch application usage count for each version
            results = []
            for doc in cursor:
                usage_count = self.applications.count_documents({
                    "resume_id": doc["_id"],
                    "user_id": ObjectId(user_id)
                })
                doc["usage_count"] = usage_count
                results.append(doc)
            return results
        except Exception:
            return []
