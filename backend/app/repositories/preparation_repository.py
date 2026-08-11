from pymongo.database import Database
from typing import Optional, List, Tuple
from bson import ObjectId
from app.schemas.preparation import PreparationTaskCreate
from datetime import datetime, timezone
import re

class PreparationRepository:
    def __init__(self, db: Database):
        self.collection = db.preparation_tasks
        self.applications = db.applications
        self.companies = db.companies
        self.jobs = db.jobs
        self.skills = db.skills
        
        # Ensure indexes
        self.collection.create_index([("user_id", 1), ("status", 1)])
        self.collection.create_index([("user_id", 1), ("deadline", 1)])
        self.collection.create_index([("user_id", 1), ("application_id", 1)])

    def get(self, task_id: str, user_id: str) -> Optional[dict]:
        try:
            obj_id = ObjectId(task_id)
            u_id = ObjectId(user_id)
        except:
            return None
            
        task = self.collection.find_one({"_id": obj_id, "user_id": u_id})
        if not task:
            return None
            
        self._hydrate_task(task)
        return task

    def _hydrate_task(self, task: dict):
        if task.get("application_id"):
            app = self.applications.find_one({"_id": task["application_id"]})
            if app:
                task["application"] = app
        if task.get("company_id"):
            comp = self.companies.find_one({"_id": task["company_id"]}, {"name": 1, "logo_url": 1})
            if comp:
                task["company"] = comp
        if task.get("job_id"):
            job = self.jobs.find_one({"_id": task["job_id"]}, {"title": 1})
            if job:
                task["job"] = job
        if task.get("skill_id"):
            skill = self.skills.find_one({"_id": task["skill_id"]})
            if skill:
                task["skill"] = skill

    def list(
        self, 
        user_id: str,
        status: Optional[str] = None,
        priority: Optional[str] = None,
        category: Optional[str] = None,
        company_id: Optional[str] = None,
        application_id: Optional[str] = None,
        skill_id: Optional[str] = None,
        search: Optional[str] = None,
        skip: int = 0, 
        limit: int = 20
    ) -> Tuple[List[dict], int]:
        
        u_id = ObjectId(user_id)
        match_stage = {"user_id": u_id}
        
        if status and status != "All":
            match_stage["status"] = status
        if priority and priority != "All":
            match_stage["priority"] = priority
        if category and category != "All":
            match_stage["category"] = category
            
        if application_id:
            try: match_stage["application_id"] = ObjectId(application_id)
            except: pass
        if company_id:
            try: match_stage["company_id"] = ObjectId(company_id)
            except: pass
        if skill_id:
            try: match_stage["skill_id"] = ObjectId(skill_id)
            except: pass

        if search:
            search_regex = re.compile(search, re.IGNORECASE)
            match_stage["$or"] = [
                {"title": search_regex},
                {"description": search_regex}
            ]

        cursor = self.collection.find(match_stage).sort([
            ("status", 1), # Todo, In Progress, Completed
            ("deadline", 1), 
            ("created_at", -1)
        ])
        
        total = self.collection.count_documents(match_stage)
        items = list(cursor.skip(skip).limit(limit))
        
        for item in items:
            self._hydrate_task(item)
            
        return items, total

    def get_overview(self, user_id: str) -> dict:
        u_id = ObjectId(user_id)
        
        pipeline = [
            {"$match": {"user_id": u_id}},
            {"$group": {
                "_id": "$status",
                "count": {"$sum": 1}
            }}
        ]
        
        results = list(self.collection.aggregate(pipeline))
        
        stats = {
            "total_tasks": 0,
            "completed": 0,
            "in_progress": 0,
            "todo": 0,
            "overdue": 0
        }
        
        for r in results:
            status = r["_id"]
            count = r["count"]
            stats["total_tasks"] += count
            if status == "Completed":
                stats["completed"] += count
            elif status == "In Progress":
                stats["in_progress"] += count
            elif status == "Todo":
                stats["todo"] += count
                
        now = datetime.now(timezone.utc)
        stats["overdue"] = self.collection.count_documents({
            "user_id": u_id,
            "status": {"$ne": "Completed"},
            "deadline": {"$lt": now}
        })
        
        upcoming = list(self.collection.find({
            "user_id": u_id,
            "status": {"$ne": "Completed"},
            "deadline": {"$gt": now}
        }).sort("deadline", 1).limit(5))
        
        high_priority = list(self.collection.find({
            "user_id": u_id,
            "status": {"$ne": "Completed"},
            "priority": {"$in": ["High", "Critical"]}
        }).sort("priority", -1).limit(5))
        
        for t in upcoming: self._hydrate_task(t)
        for t in high_priority: self._hydrate_task(t)
        
        return {
            "stats": stats,
            "upcoming_tasks": upcoming,
            "high_priority_tasks": high_priority
        }

    def create(self, obj_in: PreparationTaskCreate, user_id: str) -> dict:
        data = obj_in.model_dump()
        now = datetime.now(timezone.utc)
        
        data["user_id"] = ObjectId(user_id)
        if data.get("application_id"): data["application_id"] = ObjectId(data["application_id"])
        if data.get("company_id"): data["company_id"] = ObjectId(data["company_id"])
        if data.get("job_id"): data["job_id"] = ObjectId(data["job_id"])
        if data.get("skill_id"): data["skill_id"] = ObjectId(data["skill_id"])
        
        data["created_at"] = now
        data["updated_at"] = now
        
        if data["status"] == "Completed":
            data["completed_at"] = now
            
        result = self.collection.insert_one(data)
        data["_id"] = result.inserted_id
        
        self._hydrate_task(data)
        return data

    def update(self, task_id: str, user_id: str, update_data: dict) -> Optional[dict]:
        now = datetime.now(timezone.utc)
        update_data["updated_at"] = now
        
        if "status" in update_data:
            if update_data["status"] == "Completed":
                update_data["completed_at"] = now
            else:
                update_data["completed_at"] = None
                
        result = self.collection.find_one_and_update(
            {"_id": ObjectId(task_id), "user_id": ObjectId(user_id)},
            {"$set": update_data},
            return_document=True
        )
        
        if result:
            self._hydrate_task(result)
        return result

    def delete(self, task_id: str, user_id: str) -> bool:
        result = self.collection.delete_one({"_id": ObjectId(task_id), "user_id": ObjectId(user_id)})
        return result.deleted_count > 0
