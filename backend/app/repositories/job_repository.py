from pymongo.database import Database
from pymongo import ASCENDING, DESCENDING, IndexModel, TEXT
from typing import Optional, List, Tuple
from bson import ObjectId
from app.schemas.job import JobCreate
from datetime import datetime, timezone
import re

class JobRepository:
    def __init__(self, db: Database):
        self.collection = db.jobs
        self.companies = db.companies
        self.applications = db.applications
        self.user_skills = db.user_skills
        self.skills = db.skills
        self.bookmarks = db.job_bookmarks
        
        # Ensure indexes for discovery
        self._ensure_indexes()

    def _ensure_indexes(self):
        indexes = [
            IndexModel([("normalized_title", ASCENDING)]),
            IndexModel([("company_id", ASCENDING)]),
            IndexModel([("locations", ASCENDING)]),
            IndexModel([("job_type", ASCENDING)]),
            IndexModel([("work_mode", ASCENDING)]),
            IndexModel([("application_deadline", ASCENDING)]),
            IndexModel([("created_at", DESCENDING)]),
            IndexModel([("external_job_id", ASCENDING)], sparse=True),
        ]
        try:
            self.collection.create_indexes(indexes)
        except Exception as e:
            print(f"Error creating indexes: {e}")

    def get(self, job_id: str) -> Optional[dict]:
        try:
            obj_id = ObjectId(job_id)
        except Exception:
            return None
        
        job = self.collection.find_one({"_id": obj_id})
        if job:
            company = self.companies.find_one({"_id": job["company_id"]}, {"name": 1, "logo_url": 1})
            job["company"] = company
        return job

    def find_duplicate_job(self, normalized_title: str, company_id: ObjectId, location: str, external_job_id: str) -> Optional[dict]:
        if external_job_id:
            dup = self.collection.find_one({"external_job_id": external_job_id, "company_id": company_id})
            if dup: return dup
            
        # Fallback to title/company match
        if normalized_title and company_id:
            dup = self.collection.find_one({
                "normalized_title": normalized_title,
                "company_id": company_id
            })
            if dup: return dup
            
        return None

    def search_jobs(
        self, 
        user_id: str,
        search: Optional[str] = None, 
        company_id: Optional[str] = None, 
        job_type: Optional[str] = None, 
        work_mode: Optional[str] = None,
        location: Optional[str] = None,
        skills: Optional[List[str]] = None,
        salary_min: Optional[int] = None,
        salary_max: Optional[int] = None,
        application_status: Optional[str] = None,
        deadline: Optional[str] = None,
        sort: str = "Relevance",
        skip: int = 0, 
        limit: int = 20
    ) -> Tuple[List[dict], int]:
        
        match_stage = {"is_archived": {"$ne": True}}
        
        if search:
            # We use regex on title, company name in python side or text search.
            # Using regex on normalized title is safer for now without text index
            rgx = re.compile(search, re.IGNORECASE)
            match_stage["$or"] = [
                {"title": {"$regex": rgx}},
                {"normalized_title": {"$regex": rgx}},
                {"normalized_company_name": {"$regex": rgx}}
            ]
            
        if company_id:
            try:
                match_stage["company_id"] = ObjectId(company_id)
            except:
                pass
        if job_type and job_type != "All":
            match_stage["job_type"] = job_type
        if work_mode and work_mode != "All":
            match_stage["work_mode"] = work_mode
        if location:
            match_stage["locations"] = {"$regex": re.compile(location, re.IGNORECASE)}
            
        if skills:
            # Match any of the skills
            skill_regexes = [re.compile(s, re.IGNORECASE) for s in skills]
            match_stage["skills.name"] = {"$in": skill_regexes}

        if salary_min is not None:
            match_stage["salary_max"] = {"$gte": salary_min} # At least the max is above their min
        if salary_max is not None:
            match_stage["salary_min"] = {"$lte": salary_max}

        now = datetime.now(timezone.utc)
        if deadline == "Active":
            match_stage["$or"] = [
                {"application_deadline": {"$gte": now}},
                {"application_deadline": None}
            ]
        elif deadline == "Closing Soon":
            soon = now + datetime.timedelta(hours=72)
            match_stage["application_deadline"] = {"$gte": now, "$lte": soon}
        elif deadline == "Closed":
            match_stage["application_deadline"] = {"$lt": now}

        pipeline = [{"$match": match_stage}]
        
        sort_stage = {"created_at": -1}
        if sort == "Newest":
            sort_stage = {"created_at": -1}
        elif sort == "Oldest":
            sort_stage = {"created_at": 1}
        elif sort == "Job Title A-Z":
            sort_stage = {"normalized_title": 1}
        elif sort == "Company A-Z":
            sort_stage = {"normalized_company_name": 1}
        elif sort == "Salary High-Low":
            sort_stage = {"salary_max": -1}
        elif sort == "Deadline Soon":
            sort_stage = {"application_deadline": 1}

        u_id = ObjectId(user_id)
        
        # Lookups
        pipeline.extend([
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
                    "from": "applications",
                    "let": {"jid": "$_id"},
                    "pipeline": [
                        {"$match": {
                            "$expr": {
                                "$and": [
                                    {"$eq": ["$job_id", "$$jid"]},
                                    {"$eq": ["$user_id", u_id]}
                                ]
                            }
                        }}
                    ],
                    "as": "user_app"
                }
            },
            {
                "$lookup": {
                    "from": "job_bookmarks",
                    "let": {"jid": "$_id"},
                    "pipeline": [
                        {"$match": {
                            "$expr": {
                                "$and": [
                                    {"$eq": ["$job_id", "$$jid"]},
                                    {"$eq": ["$user_id", u_id]}
                                ]
                            }
                        }}
                    ],
                    "as": "user_bookmark"
                }
            }
        ])

        if sort != "Relevance":
            pipeline.append({"$sort": sort_stage})

        # Python processing for relevance, filtering and pagination
        cursor = self.collection.aggregate(pipeline)
        all_jobs = list(cursor)
        
        filtered_jobs = []
        for job in all_jobs:
            app = job.get("user_app", [])
            bookmark = job.get("user_bookmark", [])
            
            is_bookmarked = len(bookmark) > 0
            has_applied = len(app) > 0
            app_status = app[0].get("status") if has_applied else None
            app_id = str(app[0].get("_id")) if has_applied else None
            applied_at = app[0].get("applied_date") if has_applied else None

            job["user_relationship"] = {
                "bookmarked": is_bookmarked,
                "application_id": app_id,
                "application_status": app_status,
                "applied_at": applied_at
            }
            
            job.pop("user_app", None)
            job.pop("user_bookmark", None)

            if application_status and application_status != "All":
                current_status = app_status if has_applied else (
                    "Saved" if is_bookmarked else "Not Applied"
                )
                if current_status != application_status:
                    continue

            filtered_jobs.append(job)
            
        # In memory relevance sorting if requested (simplified for now)
        if sort == "Relevance":
            pass # Without preferences passed down, we just rely on default order or we can sort later in service

        total = len(filtered_jobs)
        paginated = filtered_jobs[skip:skip+limit]

        return paginated, total

    def get_overview(self, job_id: str, user_id: str) -> Optional[dict]:
        job = self.get(job_id)
        if not job:
            return None
            
        try:
            j_id = ObjectId(job_id)
            u_id = ObjectId(user_id)
        except:
            return None

        # Get company
        company = self.companies.find_one({"_id": job["company_id"]})

        # Get relationship
        app = self.applications.find_one({"job_id": j_id, "user_id": u_id})
        bookmark = self.bookmarks.find_one({"job_id": j_id, "user_id": u_id})

        user_relationship = {
            "bookmarked": bookmark is not None,
            "application_id": str(app["_id"]) if app else None,
            "application_status": app["status"] if app else None,
            "applied_at": app["applied_date"] if app else None
        }

        return {
            "job": job,
            "company": company,
            "user_relationship": user_relationship
        }

    def create(self, job_in: JobCreate) -> dict:
        data = job_in.model_dump()
        now = datetime.now(timezone.utc)
        data["created_at"] = now
        data["updated_at"] = now
        data["company_id"] = ObjectId(data["company_id"])
        data["is_archived"] = False
        
        # Populate normalized
        data["normalized_title"] = data.get("title", "").strip().lower()
        data["normalized_location"] = data.get("locations", [""])[0].strip().lower() if data.get("locations") else ""
        
        result = self.collection.insert_one(data)
        data["_id"] = str(result.inserted_id)
        data["company_id"] = str(data["company_id"])
        return data

    def update(self, job_id: str, update_data: dict) -> Optional[dict]:
        update_data["updated_at"] = datetime.now(timezone.utc)
        if "title" in update_data:
            update_data["normalized_title"] = update_data["title"].strip().lower()
        result = self.collection.find_one_and_update(
            {"_id": ObjectId(job_id)},
            {"$set": update_data},
            return_document=True
        )
        return result

    def delete(self, job_id: str) -> bool:
        try:
            j_id = ObjectId(job_id)
        except:
            return False
            
        app_count = self.applications.count_documents({"job_id": j_id})
        if app_count > 0:
            result = self.collection.update_one(
                {"_id": j_id},
                {"$set": {"is_archived": True, "archived_at": datetime.now(timezone.utc)}}
            )
            return result.modified_count > 0
        else:
            result = self.collection.delete_one({"_id": j_id})
            return result.deleted_count > 0

    def bookmark(self, user_id: str, job_id: str) -> bool:
        try:
            u_id = ObjectId(user_id)
            j_id = ObjectId(job_id)
        except:
            return False

        self.bookmarks.update_one(
            {"user_id": u_id, "job_id": j_id},
            {"$setOnInsert": {"created_at": datetime.now(timezone.utc)}},
            upsert=True
        )
        return True

    def remove_bookmark(self, user_id: str, job_id: str) -> bool:
        try:
            u_id = ObjectId(user_id)
            j_id = ObjectId(job_id)
        except:
            return False

        result = self.bookmarks.delete_one({"user_id": u_id, "job_id": j_id})
        return result.deleted_count > 0

    def get_saved_jobs(self, user_id: str) -> List[dict]:
        u_id = ObjectId(user_id)
        pipeline = [
            {"$match": {"user_id": u_id}},
            {"$sort": {"created_at": -1}},
            {
                "$lookup": {
                    "from": "jobs",
                    "localField": "job_id",
                    "foreignField": "_id",
                    "as": "job"
                }
            },
            {"$unwind": "$job"},
            {
                "$lookup": {
                    "from": "companies",
                    "localField": "job.company_id",
                    "foreignField": "_id",
                    "as": "company"
                }
            },
            {"$unwind": {"path": "$company", "preserveNullAndEmptyArrays": True}}
        ]
        
        cursor = self.bookmarks.aggregate(pipeline)
        
        results = []
        for b in list(cursor):
            job = b["job"]
            job["company"] = b.get("company")
            
            # check application
            app = self.applications.find_one({"user_id": u_id, "job_id": job["_id"]})
            job["user_relationship"] = {
                "bookmarked": True,
                "application_id": str(app["_id"]) if app else None,
                "application_status": app["status"] if app else None,
                "applied_at": app["applied_date"] if app else None,
                "saved_at": b["created_at"]
            }
            results.append(job)
            
        return results

    def get_skill_gap(self, user_id: str, job_id: str) -> Optional[dict]:
        job = self.get(job_id)
        if not job:
            return None
            
        required_skills = job.get("skills", [])
        if not required_skills:
            return {
                "job_id": job_id,
                "match_summary": {"matched": 0, "partial": 0, "missing": 0},
                "skills": []
            }
            
        user_skills = list(self.user_skills.find({"user_id": ObjectId(user_id)}))
        user_skills_dict = {str(s["skill_id"]): s for s in user_skills}
        
        level_map = {
            "Beginner": 1,
            "Intermediate": 2,
            "Advanced": 3,
            "Expert": 4
        }
        
        gap_results = []
        summary = {"matched": 0, "partial": 0, "missing": 0}
        
        for req_skill in required_skills:
            skill_id = str(req_skill["skill_id"])
            req_level_str = req_skill.get("required_level", "Beginner")
            req_level = level_map.get(req_level_str, 1)
            
            user_skill = user_skills_dict.get(skill_id)
            
            if not user_skill:
                status = "missing"
                summary["missing"] += 1
                user_level_str = None
            else:
                user_level_str = user_skill.get("proficiency", "Beginner")
                user_level = level_map.get(user_level_str, 1)
                
                if user_level >= req_level:
                    status = "matched"
                    summary["matched"] += 1
                else:
                    status = "partial"
                    summary["partial"] += 1
                    
            gap_results.append({
                "skill_id": skill_id,
                "name": req_skill.get("name"),
                "required_level": req_level_str,
                "user_level": user_level_str,
                "status": status,
                "is_required": req_skill.get("is_required", True)
            })
            
        return {
            "job_id": job_id,
            "match_summary": summary,
            "skills": gap_results
        }
