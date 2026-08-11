from pymongo.database import Database
from datetime import datetime, timedelta
from bson import ObjectId
from typing import Dict, Any, List

class AnalyticsRepository:
    def __init__(self, db: Database):
        self.db = db
        self.applications = db.applications
        self.jobs = db.jobs
        self.companies = db.companies
        self.preparation_tasks = db.preparation_tasks
        self.skills = db.skills
        self.resumes = db.resumes
        
    def _get_date_match(self, date_range: str) -> Dict:
        match = {}
        now = datetime.utcnow()
        if date_range == "3m":
            match["applied_date"] = {"$gte": now - timedelta(days=90)}
        elif date_range == "6m":
            match["applied_date"] = {"$gte": now - timedelta(days=180)}
        elif date_range == "12m":
            match["applied_date"] = {"$gte": now - timedelta(days=365)}
        return match

    def get_overview(self, user_id: str, date_range: str = "6m", filters: Dict = None) -> Dict[str, Any]:
        user_oid = ObjectId(user_id)
        
        # Base Match for applications
        app_match = {"user_id": user_oid}
        date_filter = self._get_date_match(date_range)
        if date_filter:
            app_match.update(date_filter)
            
        if filters:
            if filters.get("company_id"): app_match["company_id"] = ObjectId(filters["company_id"])
            if filters.get("source"): app_match["source"] = filters["source"]
            
        # 1. Summary, Funnel, Status Distribution
        # We can do this with a single aggregation
        pipeline = [
            {"$match": app_match},
            {"$facet": {
                "statuses": [
                    {"$group": {"_id": "$status", "count": {"$sum": 1}}}
                ],
                "sources": [
                    {"$group": {
                        "_id": "$source", 
                        "applications": {"$sum": 1},
                        "shortlisted": {"$sum": {"$cond": [{"$in": ["$status", ["Shortlisted", "Interview", "Selected"]]}, 1, 0]}},
                        "interviews": {"$sum": {"$cond": [{"$in": ["$status", ["Interview", "Selected"]]}, 1, 0]}},
                        "selected": {"$sum": {"$cond": [{"$eq": ["$status", "Selected"]}, 1, 0]}}
                    }},
                    {"$sort": {"applications": -1}}
                ],
                "trends": [
                    {"$group": {
                        "_id": {
                            "year": {"$year": "$applied_date"},
                            "month": {"$month": "$applied_date"}
                        },
                        "applications": {"$sum": 1},
                        "shortlisted": {"$sum": {"$cond": [{"$in": ["$status", ["Shortlisted", "Interview", "Selected"]]}, 1, 0]}},
                        "interviews": {"$sum": {"$cond": [{"$in": ["$status", ["Interview", "Selected"]]}, 1, 0]}},
                        "selected": {"$sum": {"$cond": [{"$eq": ["$status", "Selected"]}, 1, 0]}}
                    }},
                    {"$sort": {"_id.year": 1, "_id.month": 1}}
                ],
                "resumes": [
                    {"$match": {"resume_id": {"$exists": True, "$ne": None}}},
                    {"$group": {
                        "_id": "$resume_id",
                        "applications": {"$sum": 1},
                        "shortlisted": {"$sum": {"$cond": [{"$in": ["$status", ["Shortlisted", "Interview", "Selected"]]}, 1, 0]}},
                        "interviews": {"$sum": {"$cond": [{"$in": ["$status", ["Interview", "Selected"]]}, 1, 0]}},
                        "selected": {"$sum": {"$cond": [{"$eq": ["$status", "Selected"]}, 1, 0]}}
                    }}
                ]
            }}
        ]
        
        result = list(self.applications.aggregate(pipeline))
        if not result:
            return self._empty_response()
            
        facets = result[0]
        
        # Parse Statuses
        statuses = facets.get("statuses", [])
        status_dist = {s["_id"]: s["count"] for s in statuses}
        
        total_apps = sum(status_dist.values())
        active_apps = sum([count for status, count in status_dist.items() if status not in ["Selected", "Rejected", "Withdrawn"]])
        shortlisted = sum([count for status, count in status_dist.items() if status in ["Shortlisted", "Interview", "Selected"]])
        interviews = sum([count for status, count in status_dist.items() if status in ["Interview", "Selected"]])
        selected = status_dist.get("Selected", 0)
        rejected = status_dist.get("Rejected", 0)
        
        # 2. Join Jobs for Role/Company/Type Analytics
        # Since joining jobs inside the facet can be heavy, we do a separate pipeline
        job_pipeline = [
            {"$match": app_match},
            {"$lookup": {
                "from": "jobs",
                "localField": "job_id",
                "foreignField": "_id",
                "as": "job"
            }},
            {"$unwind": "$job"},
            {"$lookup": {
                "from": "companies",
                "localField": "company_id",
                "foreignField": "_id",
                "as": "company"
            }},
            {"$unwind": {"path": "$company", "preserveNullAndEmptyArrays": True}},
            {"$facet": {
                "companies": [
                    {"$group": {
                        "_id": "$company.name",
                        "applications": {"$sum": 1},
                        "shortlisted": {"$sum": {"$cond": [{"$in": ["$status", ["Shortlisted", "Interview", "Selected"]]}, 1, 0]}},
                        "interviews": {"$sum": {"$cond": [{"$in": ["$status", ["Interview", "Selected"]]}, 1, 0]}},
                        "selected": {"$sum": {"$cond": [{"$eq": ["$status", "Selected"]}, 1, 0]}}
                    }},
                    {"$sort": {"applications": -1}}
                ],
                "roles": [
                    {"$group": {
                        "_id": "$job.title",
                        "applications": {"$sum": 1},
                        "shortlisted": {"$sum": {"$cond": [{"$in": ["$status", ["Shortlisted", "Interview", "Selected"]]}, 1, 0]}},
                        "interviews": {"$sum": {"$cond": [{"$in": ["$status", ["Interview", "Selected"]]}, 1, 0]}},
                        "selected": {"$sum": {"$cond": [{"$eq": ["$status", "Selected"]}, 1, 0]}}
                    }},
                    {"$sort": {"applications": -1}}
                ],
                "job_types": [
                    {"$group": {
                        "_id": "$job.job_type",
                        "applications": {"$sum": 1},
                        "shortlisted": {"$sum": {"$cond": [{"$in": ["$status", ["Shortlisted", "Interview", "Selected"]]}, 1, 0]}},
                        "interviews": {"$sum": {"$cond": [{"$in": ["$status", ["Interview", "Selected"]]}, 1, 0]}},
                        "selected": {"$sum": {"$cond": [{"$eq": ["$status", "Selected"]}, 1, 0]}}
                    }}
                ],
                "work_modes": [
                    {"$group": {
                        "_id": "$job.work_mode",
                        "applications": {"$sum": 1},
                        "shortlisted": {"$sum": {"$cond": [{"$in": ["$status", ["Shortlisted", "Interview", "Selected"]]}, 1, 0]}},
                        "interviews": {"$sum": {"$cond": [{"$in": ["$status", ["Interview", "Selected"]]}, 1, 0]}},
                        "selected": {"$sum": {"$cond": [{"$eq": ["$status", "Selected"]}, 1, 0]}}
                    }}
                ],
                "skill_gaps": [
                    # Just count missing/partial skills across applied jobs
                    # Since job.skills is an array, we unwind it
                    {"$unwind": "$job.skills"},
                    {"$match": {"job.skills.is_required": True}},
                    {"$lookup": {
                        "from": "skills",
                        "let": {"skill_name": "$job.skills.name"},
                        "pipeline": [
                            {"$match": {
                                "$expr": {
                                    "$and": [
                                        {"$eq": ["$user_id", user_oid]},
                                        {"$eq": ["$name", "$$skill_name"]}
                                    ]
                                }
                            }}
                        ],
                        "as": "user_skill"
                    }},
                    # If user_skill is empty, it's missing. If proficiency is lower, it's partial.
                    {"$project": {
                        "skill_name": "$job.skills.name",
                        "required_level": "$job.skills.required_level",
                        "user_skill": {"$arrayElemAt": ["$user_skill", 0]}
                    }},
                    {"$group": {
                        "_id": "$skill_name",
                        "required_count": {"$sum": 1},
                        "missing_count": {"$sum": {"$cond": [{"$eq": [{"$type": "$user_skill"}, "missing"]}, 1, {"$cond": [{"$eq": ["$user_skill", None]}, 1, 0]}]}}
                    }},
                    {"$sort": {"required_count": -1}},
                    {"$limit": 10}
                ]
            }}
        ]
        
        job_result = list(self.applications.aggregate(job_pipeline))
        job_facets = job_result[0] if job_result else {}
        
        # 3. Preparation Analytics
        prep_total = self.preparation_tasks.count_documents({"user_id": user_oid})
        prep_completed = self.preparation_tasks.count_documents({"user_id": user_oid, "status": "Completed"})
        prep_overdue = self.preparation_tasks.count_documents({"user_id": user_oid, "status": {"$ne": "Completed"}, "due_date": {"$lt": datetime.utcnow()}})
        
        # Resolve Resume Names
        resume_usage_raw = facets.get("resumes", [])
        resume_ids = [r["_id"] for r in resume_usage_raw if r["_id"]]
        resumes_dict = {}
        if resume_ids:
            resumes_db = list(self.resumes.find({"_id": {"$in": resume_ids}}, {"name": 1, "version": 1}))
            resumes_dict = {str(r["_id"]): f"{r['name']} v{r.get('version', 1)}" for r in resumes_db}
            
        resume_usage = []
        for r in resume_usage_raw:
            if r["_id"]:
                r["resume_name"] = resumes_dict.get(str(r["_id"]), "Unknown Resume")
                r["_id"] = str(r["_id"])
                resume_usage.append(r)
        
        # Format Trend Data
        trend_data = []
        for t in facets.get("trends", []):
            month_str = f"{t['_id']['year']}-{str(t['_id']['month']).zfill(2)}"
            t["month"] = month_str
            del t["_id"]
            trend_data.append(t)
            
        # Fill zero rates if logic applies
        def safe_rate(num, den):
            if den == 0: return None
            return round((num / den) * 100, 1)

        summary = {
            "total_applications": total_apps,
            "active_applications": active_apps,
            "shortlisted": shortlisted,
            "interviews": interviews,
            "selected": selected,
            "rejected": rejected,
            "success_rate": safe_rate(selected, total_apps),
            "interview_conversion": safe_rate(interviews, shortlisted),
            "selection_rate": safe_rate(selected, interviews)
        }
        
        funnel = {
            "applications": total_apps,
            "assessments": 0, # Could be fetched via assessments collection, mock to 0 if none
            "shortlisted": shortlisted,
            "interviews": interviews,
            "selected": selected
        }
        
        return {
            "summary": summary,
            "funnel": funnel,
            "status_distribution": [{"name": k, "value": v} for k, v in status_dist.items()],
            "application_trend": trend_data,
            "company_performance": job_facets.get("companies", []),
            "role_performance": job_facets.get("roles", []),
            "source_performance": facets.get("sources", []),
            "job_type_performance": job_facets.get("job_types", []),
            "work_mode_performance": job_facets.get("work_modes", []),
            "preparation": {
                "total_tasks": prep_total,
                "completed": prep_completed,
                "overdue": prep_overdue,
                "completion_rate": safe_rate(prep_completed, prep_total) or 0
            },
            "skill_gaps": job_facets.get("skill_gaps", []),
            "resume_usage": resume_usage,
            "pipeline_health": {
                "active_applications": active_apps,
                "overdue_preparation": prep_overdue
            }
        }
        
    def _empty_response(self):
        return {
            "summary": {
                "total_applications": 0, "active_applications": 0, "shortlisted": 0,
                "interviews": 0, "selected": 0, "rejected": 0,
                "success_rate": None, "interview_conversion": None, "selection_rate": None
            },
            "funnel": {"applications": 0, "assessments": 0, "shortlisted": 0, "interviews": 0, "selected": 0},
            "status_distribution": [],
            "application_trend": [],
            "company_performance": [],
            "role_performance": [],
            "source_performance": [],
            "job_type_performance": [],
            "work_mode_performance": [],
            "preparation": {"total_tasks": 0, "completed": 0, "overdue": 0, "completion_rate": 0},
            "skill_gaps": [],
            "resume_usage": [],
            "pipeline_health": {"active_applications": 0, "overdue_preparation": 0}
        }
