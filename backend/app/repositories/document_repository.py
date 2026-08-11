from pymongo.database import Database
from typing import Optional, List, Tuple
from bson import ObjectId
from app.schemas.document import DocumentCreate
from datetime import datetime, timezone
import re

class DocumentRepository:
    def __init__(self, db: Database):
        self.collection = db.documents
        self.applications = db.applications
        self.companies = db.companies
        self.jobs = db.jobs
        
        # Ensure indexes
        self.collection.create_index([("user_id", 1), ("document_type", 1)])
        self.collection.create_index([("user_id", 1), ("application_id", 1)])
        self.collection.create_index([("user_id", 1), ("created_at", -1)])

    def get(self, document_id: str, user_id: str) -> Optional[dict]:
        try:
            doc = self.collection.find_one({"_id": ObjectId(document_id), "user_id": ObjectId(user_id)})
            if doc:
                self._hydrate(doc)
            return doc
        except:
            return None

    def _hydrate(self, doc: dict):
        if doc.get("application_id"):
            app = self.applications.find_one({"_id": doc["application_id"]}, {"status": 1})
            if app:
                doc["application"] = app
        if doc.get("company_id"):
            comp = self.companies.find_one({"_id": doc["company_id"]}, {"name": 1})
            if comp:
                doc["company"] = comp
        if doc.get("job_id"):
            job = self.jobs.find_one({"_id": doc["job_id"]}, {"title": 1})
            if job:
                doc["job"] = job

    def list(
        self, 
        user_id: str,
        document_type: Optional[str] = None,
        application_id: Optional[str] = None,
        company_id: Optional[str] = None,
        job_id: Optional[str] = None,
        search: Optional[str] = None,
        skip: int = 0, 
        limit: int = 20
    ) -> Tuple[List[dict], int]:
        
        u_id = ObjectId(user_id)
        match_stage = {"user_id": u_id}
        
        if document_type and document_type != "All":
            match_stage["document_type"] = document_type
            
        if application_id:
            try: match_stage["application_id"] = ObjectId(application_id)
            except: pass
        if company_id:
            try: match_stage["company_id"] = ObjectId(company_id)
            except: pass
        if job_id:
            try: match_stage["job_id"] = ObjectId(job_id)
            except: pass

        if search:
            search_regex = re.compile(search, re.IGNORECASE)
            match_stage["$or"] = [
                {"name": search_regex},
                {"file_name": search_regex}
            ]

        cursor = self.collection.find(match_stage).sort("created_at", -1)
        
        total = self.collection.count_documents(match_stage)
        items = list(cursor.skip(skip).limit(limit))
        
        for item in items:
            self._hydrate(item)
            
        return items, total

    def create(self, user_id: str, obj_in: DocumentCreate) -> dict:
        data = obj_in.model_dump()
        now = datetime.now(timezone.utc)
        
        data["user_id"] = ObjectId(user_id)
        if data.get("application_id"): data["application_id"] = ObjectId(data["application_id"])
        if data.get("company_id"): data["company_id"] = ObjectId(data["company_id"])
        if data.get("job_id"): data["job_id"] = ObjectId(data["job_id"])
        
        data["created_at"] = now
        data["updated_at"] = now
        
        result = self.collection.insert_one(data)
        data["_id"] = result.inserted_id
        
        self._hydrate(data)
        return data

    def delete(self, document_id: str, user_id: str) -> bool:
        try:
            result = self.collection.delete_one({"_id": ObjectId(document_id), "user_id": ObjectId(user_id)})
            return result.deleted_count > 0
        except Exception:
            return False
            
    def get_stats(self, user_id: str) -> dict:
        pipeline = [
            {"$match": {"user_id": ObjectId(user_id)}},
            {"$group": {
                "_id": "$document_type",
                "count": {"$sum": 1}
            }}
        ]
        
        results = list(self.collection.aggregate(pipeline))
        
        stats = {
            "total": 0,
            "resumes": 0,
            "certificates": 0,
            "job_descriptions": 0,
            "other": 0
        }
        
        for r in results:
            t = r["_id"]
            c = r["count"]
            stats["total"] += c
            
            if t == "Resume": stats["resumes"] += c
            elif t == "Certificate": stats["certificates"] += c
            elif t == "Job Description": stats["job_descriptions"] += c
            else: stats["other"] += c
            
        return stats
