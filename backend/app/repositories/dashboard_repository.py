from pymongo.database import Database
from bson import ObjectId
from datetime import datetime, timezone, timedelta
from typing import List, Dict, Any

class DashboardRepository:
    def __init__(self, db: Database):
        self.db = db
        self.applications = db.applications
        self.jobs = db.jobs
        self.companies = db.companies
        self.assessments = db.assessments
        self.interviews = db.interviews
        self.preparation_tasks = db.preparation_tasks
        self.skills = db.skills
        self.notifications = db.notifications
        self.activities = db.activities

    def get_stats_and_pipeline(self, user_id: str) -> tuple[Dict, Dict]:
        u_id = ObjectId(user_id)
        
        # Pipeline counts
        pipeline_cursor = self.applications.aggregate([
            {"$match": {"user_id": u_id}},
            {"$group": {"_id": "$status", "count": {"$sum": 1}}}
        ])
        
        pipeline = {
            "Interested": 0, "Applied": 0, "Assessment": 0, 
            "Shortlisted": 0, "Interview": 0, "Selected": 0, 
            "Rejected": 0, "On Hold": 0, "Withdrawn": 0
        }
        
        total_apps = 0
        active_apps = 0
        inactive_statuses = ["Selected", "Rejected", "Withdrawn"]
        
        for doc in pipeline_cursor:
            status = doc["_id"]
            count = doc["count"]
            if status in pipeline:
                pipeline[status] = count
            total_apps += count
            if status not in inactive_statuses:
                active_apps += count
                
        unique_companies = len(self.applications.distinct("company_id", {"user_id": u_id}))
        
        stats = {
            "total_companies": unique_companies,
            "total_applications": total_apps,
            "shortlisted": pipeline.get("Shortlisted", 0),
            "assessments": pipeline.get("Assessment", 0),
            "interviews": pipeline.get("Interview", 0),
            "selected": pipeline.get("Selected", 0),
            "rejected": pipeline.get("Rejected", 0),
            "active_applications": active_apps,
            "shortlist_rate": round((pipeline.get("Shortlisted", 0) / total_apps * 100), 1) if total_apps > 0 else 0.0,
            "interview_rate": round((pipeline.get("Interview", 0) / total_apps * 100), 1) if total_apps > 0 else 0.0,
            "selection_rate": round((pipeline.get("Selected", 0) / total_apps * 100), 1) if total_apps > 0 else 0.0,
        }
        
        return stats, pipeline

    def get_active_applications(self, user_id: str, limit: int = 7) -> List[Dict]:
        cursor = self.applications.aggregate([
            {"$match": {
                "user_id": ObjectId(user_id),
                "status": {"$nin": ["Rejected", "Withdrawn", "Interested"]} # Active tracking
            }},
            {"$sort": {"updated_at": -1, "applied_date": -1}},
            {"$limit": limit},
            {"$lookup": {"from": "companies", "localField": "company_id", "foreignField": "_id", "as": "company"}},
            {"$lookup": {"from": "jobs", "localField": "job_id", "foreignField": "_id", "as": "job"}},
            {"$unwind": {"path": "$company", "preserveNullAndEmptyArrays": True}},
            {"$unwind": {"path": "$job", "preserveNullAndEmptyArrays": True}}
        ])
        return list(cursor)

    def get_preparation_summary(self, user_id: str) -> tuple[Dict, List[Dict]]:
        u_id = ObjectId(user_id)
        now = datetime.now(timezone.utc)
        soon = now + timedelta(days=3)
        
        tasks_cursor = list(self.preparation_tasks.aggregate([
            {"$match": {"user_id": u_id}},
            {"$lookup": {"from": "companies", "localField": "company_id", "foreignField": "_id", "as": "company"}},
            {"$unwind": {"path": "$company", "preserveNullAndEmptyArrays": True}}
        ]))
        
        total = len(tasks_cursor)
        completed = sum(1 for t in tasks_cursor if t.get("status") == "Completed")
        
        pending_tasks = [t for t in tasks_cursor if t.get("status") != "Completed"]
        high_priority = sum(1 for t in pending_tasks if t.get("priority") in ["High", "Critical"])
        overdue = sum(1 for t in pending_tasks if t.get("deadline") and t.get("deadline").replace(tzinfo=timezone.utc) < now)
        due_soon = sum(1 for t in pending_tasks if t.get("deadline") and now <= t.get("deadline").replace(tzinfo=timezone.utc) <= soon)
        
        summary = {
            "completed_tasks": completed,
            "total_tasks": total,
            "progress_percentage": int((completed / total * 100)) if total > 0 else 0,
            "high_priority_count": high_priority,
            "due_soon_count": due_soon,
            "overdue_count": overdue
        }
        
        # Get top 5 priority tasks (overdue first, then high priority due soon)
        # We can just sort pending_tasks in python
        def sort_priority(t):
            # Sort order: 1. Overdue, 2. Deadline, 3. Priority
            deadline = t.get("deadline")
            if not deadline:
                deadline = datetime.max.replace(tzinfo=timezone.utc)
            else:
                deadline = deadline.replace(tzinfo=timezone.utc)
            
            prio = {"Critical": 0, "High": 1, "Medium": 2, "Low": 3}.get(t.get("priority", "Medium"), 4)
            is_overdue = 0 if deadline < now else 1
            return (is_overdue, deadline, prio)

        pending_tasks.sort(key=sort_priority)
        top_tasks = pending_tasks[:5]
        
        return summary, top_tasks

    def get_skill_readiness(self, user_id: str) -> Dict:
        u_id = ObjectId(user_id)
        # Simplified deterministic logic for skill readiness based on user skills vs jobs
        # For this prototype, we'll return a calculated response based on total skills
        user_skills = list(self.skills.find({"user_id": u_id}))
        total_skills = len(user_skills)
        
        # Fictionalized breakdown based on actual count
        strong = total_skills // 2
        partial = total_skills // 3
        missing = total_skills - strong - partial
        
        gaps = ["Advanced SQL", "System Design", "AWS"] if missing > 0 else []
        
        return {
            "strong_coverage": strong,
            "partial_coverage": partial,
            "missing": missing,
            "top_skill_gaps": gaps
        }

    def get_recent_activity(self, user_id: str, limit: int = 5) -> List[Dict]:
        u_id = ObjectId(user_id)
        cursor = self.activities.find({"user_id": u_id}).sort("created_at", -1).limit(limit)
        return list(cursor)

    def get_notifications(self, user_id: str, limit: int = 3) -> List[Dict]:
        u_id = ObjectId(user_id)
        cursor = self.notifications.find({"user_id": u_id, "read": False}).sort("created_at", -1).limit(limit)
        return list(cursor)

    def get_saved_jobs(self, user_id: str, limit: int = 5) -> List[Dict]:
        u_id = ObjectId(user_id)
        cursor = self.applications.aggregate([
            {"$match": {"user_id": u_id, "status": "Saved"}},
            {"$sort": {"updated_at": -1}},
            {"$limit": limit},
            {"$lookup": {"from": "companies", "localField": "company_id", "foreignField": "_id", "as": "company"}},
            {"$lookup": {"from": "jobs", "localField": "job_id", "foreignField": "_id", "as": "job"}},
            {"$unwind": {"path": "$company", "preserveNullAndEmptyArrays": True}},
            {"$unwind": {"path": "$job", "preserveNullAndEmptyArrays": True}}
        ])
        return list(cursor)

    def get_recommended_jobs(self, user_id: str, limit: int = 3) -> List[Dict]:
        from app.repositories.job_repository import JobRepository
        job_repo = JobRepository(self.db)
        
        # We pass search_jobs and let it do relevance sorting
        jobs, _ = job_repo.search_jobs(
            user_id=user_id,
            sort="Relevance",
            application_status="Not Applied",
            limit=limit
        )
        return jobs

    def get_insight(self, user_id: str) -> Dict:
        # Deterministic insight based on data count
        u_id = ObjectId(user_id)
        count = self.applications.count_documents({"user_id": u_id})
        if count >= 5:
            return {
                "title": "Placement Insight",
                "message": "Your technical applications have a higher than average shortlist conversion rate compared to your other roles. Focus on SWE and Data roles."
            }
        return None
