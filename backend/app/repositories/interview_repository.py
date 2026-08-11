from pymongo.database import Database
from typing import Optional, List, Tuple
from bson import ObjectId
from app.schemas.interview import InterviewCreate
from datetime import datetime, timezone
import re

class InterviewRepository:
    def __init__(self, db: Database):
        self.collection = db.interviews
        self.applications = db.applications
        self.companies = db.companies
        self.jobs = db.jobs

    def get(self, interview_id: str, user_id: str) -> Optional[dict]:
        try:
            obj_id = ObjectId(interview_id)
            u_id = ObjectId(user_id)
        except:
            return None
            
        interview = self.collection.find_one({"_id": obj_id, "user_id": u_id})
        if not interview:
            return None
            
        # Hydrate
        app = self.applications.find_one({"_id": interview["application_id"]})
        if app:
            company = self.companies.find_one({"_id": app["company_id"]}, {"name": 1, "logo_url": 1})
            job = self.jobs.find_one({"_id": app["job_id"]}, {"title": 1})
            app["company"] = company
            app["job"] = job
            interview["application"] = app
            
        return interview

    def list(
        self, 
        user_id: str,
        status: Optional[str] = None,
        result: Optional[str] = None,
        interview_type: Optional[str] = None,
        company_id: Optional[str] = None,
        application_id: Optional[str] = None,
        date_from: Optional[datetime] = None,
        date_to: Optional[datetime] = None,
        search: Optional[str] = None,
        skip: int = 0, 
        limit: int = 20
    ) -> Tuple[List[dict], int]:
        
        u_id = ObjectId(user_id)
        match_stage = {"user_id": u_id}
        
        if application_id:
            try:
                match_stage["application_id"] = ObjectId(application_id)
            except:
                pass
                
        if status and status != "All":
            match_stage["status"] = status
            
        if result and result != "All":
            match_stage["result"] = result
            
        if interview_type and interview_type != "All":
            match_stage["interview_type"] = interview_type
            
        if date_from or date_to:
            date_query = {}
            if date_from:
                date_query["$gte"] = date_from
            if date_to:
                date_query["$lte"] = date_to
            match_stage["scheduled_at"] = date_query

        pipeline = [
            {"$match": match_stage},
            {
                "$lookup": {
                    "from": "applications",
                    "localField": "application_id",
                    "foreignField": "_id",
                    "as": "application"
                }
            },
            {"$unwind": {"path": "$application", "preserveNullAndEmptyArrays": True}},
            {
                "$lookup": {
                    "from": "companies",
                    "localField": "application.company_id",
                    "foreignField": "_id",
                    "as": "company"
                }
            },
            {"$unwind": {"path": "$company", "preserveNullAndEmptyArrays": True}},
            {
                "$lookup": {
                    "from": "jobs",
                    "localField": "application.job_id",
                    "foreignField": "_id",
                    "as": "job"
                }
            },
            {"$unwind": {"path": "$job", "preserveNullAndEmptyArrays": True}}
        ]
        
        post_match = {}
        if company_id:
            try:
                post_match["company._id"] = ObjectId(company_id)
            except:
                pass
                
        if search:
            search_regex = re.compile(search, re.IGNORECASE)
            post_match["$or"] = [
                {"company.name": search_regex},
                {"job.title": search_regex},
                {"round_name": search_regex},
                {"interviewer_name": search_regex}
            ]
            
        if post_match:
            pipeline.append({"$match": post_match})
            
        pipeline.append({"$sort": {"scheduled_at": 1, "created_at": -1}})
        
        count_pipeline = pipeline.copy()
        count_pipeline.append({"$count": "total"})
        
        pipeline.append({"$skip": skip})
        pipeline.append({"$limit": limit})
        
        cursor = self.collection.aggregate(pipeline)
        items = list(cursor)
        
        count_result = list(self.collection.aggregate(count_pipeline))
        total = count_result[0]["total"] if count_result else 0
        
        return items, total

    def get_stats(self, user_id: str) -> dict:
        u_id = ObjectId(user_id)
        pipeline = [
            {"$match": {"user_id": u_id}},
            {"$group": {
                "_id": {
                    "status": "$status",
                    "result": "$result"
                },
                "count": {"$sum": 1}
            }}
        ]
        
        results = list(self.collection.aggregate(pipeline))
        
        stats = {
            "Total": 0,
            "Upcoming": 0,
            "Completed": 0,
            "Passed": 0,
            "Failed": 0
        }
        
        for r in results:
            status = r["_id"].get("status")
            result = r["_id"].get("result")
            count = r["count"]
            
            stats["Total"] += count
            if status == "Scheduled":
                stats["Upcoming"] += count
            elif status == "Completed":
                stats["Completed"] += count
                
            if result == "Passed":
                stats["Passed"] += count
            elif result == "Failed":
                stats["Failed"] += count
                
        return stats

    def create(self, obj_in: InterviewCreate, user_id: str) -> dict:
        data = obj_in.model_dump()
        now = datetime.now(timezone.utc)
        
        app = self.applications.find_one({"_id": ObjectId(data["application_id"]), "user_id": ObjectId(user_id)})
        if not app:
            raise ValueError("Application not found or access denied")
            
        data["user_id"] = ObjectId(user_id)
        data["application_id"] = ObjectId(data["application_id"])
        data["created_at"] = now
        data["updated_at"] = now
        
        result = self.collection.insert_one(data)
        data["_id"] = result.inserted_id
        
        return data

    def update(self, interview_id: str, user_id: str, update_data: dict) -> Optional[dict]:
        update_data["updated_at"] = datetime.now(timezone.utc)
        result = self.collection.find_one_and_update(
            {"_id": ObjectId(interview_id), "user_id": ObjectId(user_id)},
            {"$set": update_data},
            return_document=True
        )
        return result

    def delete(self, interview_id: str, user_id: str) -> bool:
        result = self.collection.delete_one({"_id": ObjectId(interview_id), "user_id": ObjectId(user_id)})
        return result.deleted_count > 0
