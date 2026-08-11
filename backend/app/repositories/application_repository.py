from pymongo.database import Database
from typing import Optional, List, Tuple
from bson import ObjectId
from app.schemas.application import ApplicationCreate
from datetime import datetime, timezone
import re

class ApplicationRepository:
    def __init__(self, db: Database):
        self.collection = db.applications
        self.history = db.application_status_history
        self.companies = db.companies
        self.jobs = db.jobs
        self.assessments = db.assessments
        self.interviews = db.interviews

    def get_by_user_and_job(self, user_id: str, job_id: str) -> Optional[dict]:
        return self.collection.find_one({
            "user_id": ObjectId(user_id),
            "job_id": ObjectId(job_id)
        })

    def get(self, application_id: str, user_id: str) -> Optional[dict]:
        try:
            obj_id = ObjectId(application_id)
            u_id = ObjectId(user_id)
        except:
            return None
            
        app = self.collection.find_one({"_id": obj_id, "user_id": u_id})
        if app:
            app["company"] = self.companies.find_one({"_id": app["company_id"]}, {"name": 1, "logo_url": 1})
            app["job"] = self.jobs.find_one({"_id": app["job_id"]}, {"title": 1})
            app["status_history"] = list(self.history.find({"application_id": obj_id}).sort("changed_at", 1))
            
        return app

    def list(
        self, 
        user_id: str, 
        search: Optional[str] = None,
        status: Optional[str] = None, 
        company_id: Optional[str] = None,
        job_type: Optional[str] = None,
        source: Optional[str] = None,
        date_from: Optional[datetime] = None,
        date_to: Optional[datetime] = None,
        sort: str = "Recently Updated",
        skip: int = 0, 
        limit: int = 20
    ) -> Tuple[List[dict], int]:
        
        u_id = ObjectId(user_id)
        match_stage = {"user_id": u_id}
        
        if status and status != "All":
            match_stage["status"] = status
            
        if company_id:
            try:
                match_stage["company_id"] = ObjectId(company_id)
            except:
                pass
                
        if source and source != "All":
            match_stage["source"] = source
            
        if date_from or date_to:
            date_query = {}
            if date_from:
                date_query["$gte"] = date_from
            if date_to:
                date_query["$lte"] = date_to
            match_stage["applied_date"] = date_query

        pipeline = [
            {"$match": match_stage},
            {
                "$lookup": {
                    "from": "companies",
                    "localField": "company_id",
                    "foreignField": "_id",
                    "as": "company"
                }
            },
            {"$unwind": {"path": "$company", "preserveNullAndEmptyArrays": True}},
            {
                "$lookup": {
                    "from": "jobs",
                    "localField": "job_id",
                    "foreignField": "_id",
                    "as": "job"
                }
            },
            {"$unwind": {"path": "$job", "preserveNullAndEmptyArrays": True}}
        ]
        
        # Apply job_type filter and search after lookups
        post_match = {}
        if search:
            search_regex = re.compile(search, re.IGNORECASE)
            post_match["$or"] = [
                {"company.name": search_regex},
                {"job.title": search_regex}
            ]
        if job_type and job_type != "All":
            post_match["job.job_type"] = job_type
            
        if post_match:
            pipeline.append({"$match": post_match})
            
        # Determine sorting
        sort_stage = {"updated_at": -1}
        if sort == "Recently Applied":
            sort_stage = {"applied_date": -1}
        elif sort == "Oldest Applied":
            sort_stage = {"applied_date": 1}
        elif sort == "Recently Updated":
            sort_stage = {"updated_at": -1}
        elif sort == "Deadline Soon":
            sort_stage = {"job.application_deadline": 1}
        elif sort == "Company A-Z":
            sort_stage = {"company.name": 1}
        elif sort == "Job A-Z":
            sort_stage = {"job.title": 1}
            
        pipeline.append({"$sort": sort_stage})
        
        # Count pipeline
        count_pipeline = pipeline.copy()
        count_pipeline.append({"$count": "total"})
        
        # Pagination
        pipeline.append({"$skip": skip})
        pipeline.append({"$limit": limit})
        
        cursor = self.collection.aggregate(pipeline)
        apps = list(cursor)
        
        count_result = list(self.collection.aggregate(count_pipeline))
        total = count_result[0]["total"] if count_result else 0
        
        return apps, total

    def get_overview(self, application_id: str, user_id: str) -> Optional[dict]:
        try:
            obj_id = ObjectId(application_id)
            u_id = ObjectId(user_id)
        except:
            return None
            
        app = self.collection.find_one({"_id": obj_id, "user_id": u_id})
        if not app:
            return None
            
        company = self.companies.find_one({"_id": app["company_id"]})
        job = self.jobs.find_one({"_id": app["job_id"]})
        status_history = list(self.history.find({"application_id": obj_id}).sort("changed_at", 1))
        
        assessments = list(self.assessments.find({"application_id": obj_id}).sort("deadline", 1))
        interviews = list(self.interviews.find({"application_id": obj_id}).sort("scheduled_at", 1))
        
        return {
            "application": app,
            "company": company,
            "job": job,
            "status_history": status_history,
            "assessments": assessments,
            "interviews": interviews
        }

    def get_stats(self, user_id: str) -> dict:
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
            "Total": 0,
            "Active": 0,
            "Shortlisted": 0,
            "Interviews": 0,
            "Selected": 0,
            "Rejected": 0
        }
        
        for r in results:
            status = r["_id"]
            count = r["count"]
            stats["Total"] += count
            if status in ["Applied", "Assessment", "Shortlisted", "Interview"]:
                stats["Active"] += count
            if status == "Shortlisted":
                stats["Shortlisted"] = count
            elif status == "Interview":
                stats["Interviews"] = count
            elif status == "Selected":
                stats["Selected"] = count
            elif status == "Rejected":
                stats["Rejected"] = count
                
        return stats

    def create(self, app_in: ApplicationCreate, user_id: str, company_id: str) -> dict:
        data = app_in.model_dump()
        now = datetime.now(timezone.utc)
        
        data["user_id"] = ObjectId(user_id)
        data["job_id"] = ObjectId(data["job_id"])
        data["company_id"] = ObjectId(company_id)
        if data.get("resume_id"):
            data["resume_id"] = ObjectId(data["resume_id"])
            
        if not data.get("applied_date"):
            data["applied_date"] = now
            
        data["created_at"] = now
        data["updated_at"] = now
        
        result = self.collection.insert_one(data)
        data["_id"] = result.inserted_id
        
        # Create initial history
        self.history.insert_one({
            "application_id": data["_id"],
            "user_id": ObjectId(user_id),
            "old_status": "Interested",
            "new_status": data["status"],
            "note": data.get("notes", "Initial application"),
            "changed_at": now
        })
        
        data["_id"] = str(data["_id"])
        data["user_id"] = str(data["user_id"])
        data["job_id"] = str(data["job_id"])
        data["company_id"] = str(data["company_id"])
        if data.get("resume_id"):
            data["resume_id"] = str(data["resume_id"])
            
        print("DEBUG DATA:", {k: type(v) for k, v in data.items()})
        return data

    def update_status(self, application_id: str, user_id: str, new_status: str, note: str = "") -> Optional[dict]:
        app = self.get(application_id, user_id)
        if not app:
            return None
            
        old_status = app["status"]
        if old_status == new_status:
            return app
            
        now = datetime.now(timezone.utc)
        updated_app = self.collection.find_one_and_update(
            {"_id": ObjectId(application_id), "user_id": ObjectId(user_id)},
            {"$set": {"status": new_status, "updated_at": now}},
            return_document=True
        )
        
        self.history.insert_one({
            "application_id": ObjectId(application_id),
            "user_id": ObjectId(user_id),
            "old_status": old_status,
            "new_status": new_status,
            "note": note,
            "changed_at": now
        })
        
        return updated_app

    def delete(self, application_id: str, user_id: str) -> bool:
        result = self.collection.delete_one({"_id": ObjectId(application_id), "user_id": ObjectId(user_id)})
        # Delete history as well
        self.history.delete_many({"application_id": ObjectId(application_id)})
        return result.deleted_count > 0
