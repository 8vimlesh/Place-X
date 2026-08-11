from pymongo.database import Database
from typing import Optional, List, Tuple
from bson import ObjectId
from app.schemas.company import CompanyCreate
from datetime import datetime, timezone
import re

class CompanyRepository:
    def __init__(self, db: Database):
        self.collection = db.companies
        self.jobs = db.jobs
        self.applications = db.applications
        self.history = db.application_status_history

    def get(self, company_id: str) -> Optional[dict]:
        try:
            obj_id = ObjectId(company_id)
        except Exception:
            return None
        company = self.collection.find_one({"_id": obj_id})
        if company:
            company["job_count"] = self.jobs.count_documents({"company_id": obj_id})
        return company

    def list(
        self, 
        user_id: str,
        search: Optional[str] = None, 
        industry: Optional[str] = None,
        company_type: Optional[str] = None,
        location: Optional[str] = None,
        application_status: Optional[str] = None,
        sort: str = "Recently Added",
        skip: int = 0, 
        limit: int = 20
    ) -> Tuple[List[dict], int]:
        
        match_stage = {}
        if search:
            match_stage["name"] = {"$regex": re.compile(search, re.IGNORECASE)}
        if industry and industry != "All":
            match_stage["industry"] = industry
        if company_type and company_type != "All":
            match_stage["company_type"] = company_type
        if location:
            # We assume locations is a list of strings
            match_stage["locations"] = {"$regex": re.compile(location, re.IGNORECASE)}

        pipeline = [{"$match": match_stage}]
        
        # Determine sorting
        sort_stage = {"_id": -1} # default Recently Added
        if sort == "Company Name A-Z":
            sort_stage = {"name": 1}
        elif sort == "Company Name Z-A":
            sort_stage = {"name": -1}
        elif sort == "Most Jobs":
            sort_stage = {"job_count": -1}

        # Need to calculate user's relationship.
        # We join user applications for this company.
        u_id = ObjectId(user_id)
        pipeline.extend([
            {
                "$lookup": {
                    "from": "applications",
                    "let": {"cid": "$_id"},
                    "pipeline": [
                        {"$match": {
                            "$expr": {
                                "$and": [
                                    {"$eq": ["$company_id", "$$cid"]},
                                    {"$eq": ["$user_id", u_id]}
                                ]
                            }
                        }}
                    ],
                    "as": "user_apps"
                }
            },
            {
                "$lookup": {
                    "from": "jobs",
                    "localField": "_id",
                    "foreignField": "company_id",
                    "as": "company_jobs"
                }
            },
            {
                "$addFields": {
                    "job_count": {"$size": "$company_jobs"}
                }
            },
            {
                "$project": {
                    "company_jobs": 0
                }
            }
        ])

        # Execute aggregation to process status mapping in python (or do it in Mongo, but Python is easier for priority logic)
        cursor = self.collection.aggregate(pipeline)
        all_companies = list(cursor)

        status_priority = {
            "Selected": 1,
            "Interview": 2,
            "Shortlisted": 3,
            "Assessment": 4,
            "Applied": 5,
            "Interested": 6,
            "On Hold": 7,
            "Rejected": 8,
            "Withdrawn": 9,
            "Not Applied": 10
        }

        # Process relations
        filtered_companies = []
        for c in all_companies:
            apps = c.get("user_apps", [])
            if not apps:
                c["user_status"] = "Not Applied"
            else:
                best_status = "Not Applied"
                best_prio = 99
                for a in apps:
                    st = a.get("status", "Applied")
                    prio = status_priority.get(st, 99)
                    if prio < best_prio:
                        best_prio = prio
                        best_status = st
                c["user_status"] = best_status
            
            # Remove raw user_apps to save bandwidth
            c.pop("user_apps", None)

            # Filter by application status if requested
            if application_status and application_status != "All":
                if c["user_status"] != application_status:
                    continue
                    
            filtered_companies.append(c)

        # Python-side sort if it's not simple
        if sort == "Company Name A-Z":
            filtered_companies.sort(key=lambda x: x.get("name", "").lower())
        elif sort == "Company Name Z-A":
            filtered_companies.sort(key=lambda x: x.get("name", "").lower(), reverse=True)
        elif sort == "Most Jobs":
            filtered_companies.sort(key=lambda x: x.get("job_count", 0), reverse=True)
        else: # Recently Added (by _id which contains timestamp)
            filtered_companies.sort(key=lambda x: x["_id"], reverse=True)

        total = len(filtered_companies)
        paginated = filtered_companies[skip:skip+limit]

        return paginated, total

    def get_overview(self, company_id: str, user_id: str) -> Optional[dict]:
        try:
            c_id = ObjectId(company_id)
            u_id = ObjectId(user_id)
        except:
            return None

        company = self.collection.find_one({"_id": c_id})
        if not company:
            return None

        jobs = list(self.jobs.find({"company_id": c_id}).sort("created_at", -1))
        job_count = len(jobs)
        
        apps = list(self.applications.aggregate([
            {"$match": {"company_id": c_id, "user_id": u_id}},
            {"$lookup": {
                "from": "jobs",
                "localField": "job_id",
                "foreignField": "_id",
                "as": "job"
            }},
            {"$unwind": {"path": "$job", "preserveNullAndEmptyArrays": True}}
        ]))
        
        stats = {
            "jobs": job_count,
            "applications": len(apps),
            "shortlisted": sum(1 for a in apps if a["status"] == "Shortlisted"),
            "interviews": sum(1 for a in apps if a["status"] == "Interview"),
            "selected": sum(1 for a in apps if a["status"] == "Selected"),
        }

        # Activity timeline (fetch from history)
        app_ids = [a["_id"] for a in apps]
        activity = []
        if app_ids:
            activity = list(self.history.aggregate([
                {"$match": {"application_id": {"$in": app_ids}}},
                {"$sort": {"changed_at": -1}},
                {"$lookup": {
                    "from": "applications",
                    "localField": "application_id",
                    "foreignField": "_id",
                    "as": "app"
                }},
                {"$unwind": {"path": "$app"}},
                {"$lookup": {
                    "from": "jobs",
                    "localField": "app.job_id",
                    "foreignField": "_id",
                    "as": "job"
                }},
                {"$unwind": {"path": "$job", "preserveNullAndEmptyArrays": True}}
            ]))

        # Format timeline
        timeline = []
        for act in activity:
            job_title = act.get("job", {}).get("title", "Unknown Role")
            new_st = act["new_status"]
            timeline.append({
                "id": str(act["_id"]),
                "date": act["changed_at"],
                "description": f"Status updated to {new_st} for {job_title}"
            })

        return {
            "company": company,
            "stats": stats,
            "jobs": jobs,
            "applications": apps,
            "activity": timeline
        }

    def create(self, company_in: CompanyCreate) -> dict:
        data = company_in.model_dump()
        now = datetime.now(timezone.utc)
        data["created_at"] = now
        data["updated_at"] = now
        
        result = self.collection.insert_one(data)
        data["_id"] = str(result.inserted_id)
        data["job_count"] = 0
        return data

    def update(self, company_id: str, update_data: dict) -> Optional[dict]:
        update_data["updated_at"] = datetime.now(timezone.utc)
        result = self.collection.find_one_and_update(
            {"_id": ObjectId(company_id)},
            {"$set": update_data},
            return_document=True
        )
        if result:
            result["job_count"] = self.jobs.count_documents({"company_id": result["_id"]})
        return result

    def delete(self, company_id: str) -> Tuple[bool, str]:
        # PREVENT DELETION if dependent jobs exist
        try:
            c_id = ObjectId(company_id)
        except:
            return False, "Invalid ID"
            
        job_count = self.jobs.count_documents({"company_id": c_id})
        if job_count > 0:
            return False, "Cannot delete company because it has existing jobs."
            
        app_count = self.applications.count_documents({"company_id": c_id})
        if app_count > 0:
            return False, "Cannot delete company because it has associated applications."
            
        result = self.collection.delete_one({"_id": c_id})
        if result.deleted_count > 0:
            return True, "Success"
        return False, "Company not found"
