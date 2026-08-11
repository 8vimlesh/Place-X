import asyncio
from datetime import datetime, timedelta
from typing import List, Optional
from bson import ObjectId

from app.db.database import db_manager
from app.schemas.calendar import CalendarEvent, CalendarEventType, CalendarResponse

class CalendarService:
    @staticmethod
    async def get_events(
        user_id: str,
        start_date: datetime,
        end_date: datetime,
        types: Optional[List[CalendarEventType]] = None,
        company_id: Optional[str] = None,
        application_id: Optional[str] = None
    ) -> CalendarResponse:
        db = db_manager.db
        user_obj_id = ObjectId(user_id)
        
        events: List[CalendarEvent] = []
        
        # Build tasks concurrently
        tasks = []
        
        should_fetch_interviews = not types or CalendarEventType.INTERVIEW in types
        should_fetch_assessments = not types or CalendarEventType.ASSESSMENT in types
        should_fetch_tasks = not types or CalendarEventType.PREPARATION_TASK in types
        should_fetch_followups = not types or CalendarEventType.FOLLOW_UP in types
        should_fetch_jobs = not types or CalendarEventType.JOB_DEADLINE in types

        # 1. Interviews
        if should_fetch_interviews:
            tasks.append(CalendarService._fetch_interviews(db, user_obj_id, start_date, end_date, company_id, application_id))
            
        # 2. Assessments
        if should_fetch_assessments:
            tasks.append(CalendarService._fetch_assessments(db, user_obj_id, start_date, end_date, company_id, application_id))
            
        # 3. Preparation Tasks
        if should_fetch_tasks:
            tasks.append(CalendarService._fetch_prep_tasks(db, user_obj_id, start_date, end_date, company_id, application_id))
            
        # 4. Applications (Follow-ups)
        if should_fetch_followups:
            tasks.append(CalendarService._fetch_follow_ups(db, user_obj_id, start_date, end_date, company_id, application_id))
            
        # 5. Jobs (Deadlines)
        if should_fetch_jobs:
            tasks.append(CalendarService._fetch_jobs(db, user_obj_id, start_date, end_date, company_id))

        results = await asyncio.gather(*tasks)
        for result_list in results:
            events.extend(result_list)
            
        # Sort chronologically
        events.sort(key=lambda x: x.start)
        
        return CalendarResponse(events=events)

    @staticmethod
    async def _fetch_interviews(db, user_id, start_date, end_date, company_id=None, application_id=None) -> List[CalendarEvent]:
        query = {
            "user_id": user_id,
            "scheduled_at": {"$gte": start_date, "$lte": end_date}
        }
        if application_id:
            query["application_id"] = ObjectId(application_id)
            
        events = []
        # Join with applications/companies to get company/job names
        pipeline = [
            {"$match": query},
            {
                "$lookup": {
                    "from": "applications",
                    "localField": "application_id",
                    "foreignField": "_id",
                    "as": "app"
                }
            },
            {"$unwind": {"path": "$app", "preserveNullAndEmptyArrays": True}},
            {
                "$lookup": {
                    "from": "companies",
                    "localField": "app.company_id",
                    "foreignField": "_id",
                    "as": "comp"
                }
            },
            {"$unwind": {"path": "$comp", "preserveNullAndEmptyArrays": True}},
            {
                "$lookup": {
                    "from": "jobs",
                    "localField": "app.job_id",
                    "foreignField": "_id",
                    "as": "job_doc"
                }
            },
            {"$unwind": {"path": "$job_doc", "preserveNullAndEmptyArrays": True}},
        ]
        
        async for i in db.interviews.aggregate(pipeline):
            if company_id and str(i.get("comp", {}).get("_id")) != company_id:
                continue
                
            start = i.get("scheduled_at")
            duration_minutes = i.get("duration", 60)
            end = start + timedelta(minutes=duration_minutes) if start else None
            
            events.append(CalendarEvent(
                id=f"interview:{str(i['_id'])}",
                type=CalendarEventType.INTERVIEW,
                title=f"{i.get('type', 'Interview')}",
                start=start,
                end=end,
                all_day=False,
                entity_id=str(i["_id"]),
                company=i.get("comp", {}).get("name"),
                job=i.get("job_doc", {}).get("title"),
                status=i.get("status")
            ))
        return events

    @staticmethod
    async def _fetch_assessments(db, user_id, start_date, end_date, company_id=None, application_id=None) -> List[CalendarEvent]:
        # Assessments have scheduled_at and deadline. 
        query = {
            "user_id": user_id,
            "$or": [
                {"deadline": {"$gte": start_date, "$lte": end_date}},
                {"scheduled_at": {"$gte": start_date, "$lte": end_date}}
            ]
        }
        if application_id:
            query["application_id"] = ObjectId(application_id)
            
        events = []
        pipeline = [
            {"$match": query},
            {
                "$lookup": {
                    "from": "applications",
                    "localField": "application_id",
                    "foreignField": "_id",
                    "as": "app"
                }
            },
            {"$unwind": {"path": "$app", "preserveNullAndEmptyArrays": True}},
            {
                "$lookup": {
                    "from": "companies",
                    "localField": "app.company_id",
                    "foreignField": "_id",
                    "as": "comp"
                }
            },
            {"$unwind": {"path": "$comp", "preserveNullAndEmptyArrays": True}},
            {
                "$lookup": {
                    "from": "jobs",
                    "localField": "app.job_id",
                    "foreignField": "_id",
                    "as": "job_doc"
                }
            },
            {"$unwind": {"path": "$job_doc", "preserveNullAndEmptyArrays": True}},
        ]
        
        async for a in db.assessments.aggregate(pipeline):
            if company_id and str(a.get("comp", {}).get("_id")) != company_id:
                continue
                
            scheduled = a.get("scheduled_at")
            deadline = a.get("deadline")
            
            if scheduled:
                duration_minutes = a.get("duration", 60)
                end = scheduled + timedelta(minutes=duration_minutes)
                events.append(CalendarEvent(
                    id=f"assessment:{str(a['_id'])}",
                    type=CalendarEventType.ASSESSMENT,
                    title=f"{a.get('title', 'Assessment')}",
                    start=scheduled,
                    end=end,
                    all_day=False,
                    entity_id=str(a["_id"]),
                    company=a.get("comp", {}).get("name"),
                    job=a.get("job_doc", {}).get("title"),
                    status=a.get("status")
                ))
            elif deadline:
                events.append(CalendarEvent(
                    id=f"assessment:{str(a['_id'])}",
                    type=CalendarEventType.ASSESSMENT,
                    title=f"{a.get('title', 'Assessment')} Deadline",
                    start=deadline,
                    all_day=True,
                    entity_id=str(a["_id"]),
                    company=a.get("comp", {}).get("name"),
                    job=a.get("job_doc", {}).get("title"),
                    status=a.get("status")
                ))
        return events

    @staticmethod
    async def _fetch_prep_tasks(db, user_id, start_date, end_date, company_id=None, application_id=None) -> List[CalendarEvent]:
        query = {
            "user_id": user_id,
            "deadline": {"$gte": start_date, "$lte": end_date}
        }
        if application_id:
            query["application_id"] = ObjectId(application_id)
            
        events = []
        pipeline = [
            {"$match": query},
            {
                "$lookup": {
                    "from": "applications",
                    "localField": "application_id",
                    "foreignField": "_id",
                    "as": "app"
                }
            },
            {"$unwind": {"path": "$app", "preserveNullAndEmptyArrays": True}},
            {
                "$lookup": {
                    "from": "companies",
                    "localField": "app.company_id",
                    "foreignField": "_id",
                    "as": "comp"
                }
            },
            {"$unwind": {"path": "$comp", "preserveNullAndEmptyArrays": True}},
            {
                "$lookup": {
                    "from": "jobs",
                    "localField": "app.job_id",
                    "foreignField": "_id",
                    "as": "job_doc"
                }
            },
            {"$unwind": {"path": "$job_doc", "preserveNullAndEmptyArrays": True}},
        ]
        
        async for t in db.preparation_tasks.aggregate(pipeline):
            if company_id and str(t.get("comp", {}).get("_id")) != company_id:
                continue
                
            events.append(CalendarEvent(
                id=f"task:{str(t['_id'])}",
                type=CalendarEventType.PREPARATION_TASK,
                title=t.get("title", "Preparation Task"),
                start=t.get("deadline"),
                all_day=True,
                entity_id=str(t["_id"]),
                company=t.get("comp", {}).get("name"),
                job=t.get("job_doc", {}).get("title"),
                status=t.get("status")
            ))
        return events

    @staticmethod
    async def _fetch_follow_ups(db, user_id, start_date, end_date, company_id=None, application_id=None) -> List[CalendarEvent]:
        query = {
            "user_id": user_id,
            "follow_up_at": {"$gte": start_date, "$lte": end_date}
        }
        if application_id:
            query["_id"] = ObjectId(application_id)
        if company_id:
            query["company_id"] = ObjectId(company_id)
            
        events = []
        pipeline = [
            {"$match": query},
            {
                "$lookup": {
                    "from": "companies",
                    "localField": "company_id",
                    "foreignField": "_id",
                    "as": "comp"
                }
            },
            {"$unwind": {"path": "$comp", "preserveNullAndEmptyArrays": True}},
            {
                "$lookup": {
                    "from": "jobs",
                    "localField": "job_id",
                    "foreignField": "_id",
                    "as": "job_doc"
                }
            },
            {"$unwind": {"path": "$job_doc", "preserveNullAndEmptyArrays": True}},
        ]
        
        async for a in db.applications.aggregate(pipeline):
            events.append(CalendarEvent(
                id=f"followup:{str(a['_id'])}",
                type=CalendarEventType.FOLLOW_UP,
                title="Application Follow-up",
                start=a.get("follow_up_at"),
                all_day=False, # It has time component
                entity_id=str(a["_id"]),
                company=a.get("comp", {}).get("name"),
                job=a.get("job_doc", {}).get("title"),
                status=a.get("status")
            ))
        return events

    @staticmethod
    async def _fetch_jobs(db, user_id, start_date, end_date, company_id=None) -> List[CalendarEvent]:
        # We need jobs that have application_deadlines in the range
        # And we need to check if user has applied to them or if they saved them.
        # But here job_deadline usually applies to saved jobs. Let's find jobs that the user has an application for (or maybe bookmarked, but we only track applications).
        # We will get all applications for this user, get their job_ids, and get job deadlines.
        # Let's query applications -> jobs
        query = {
            "user_id": user_id
        }
        
        events = []
        pipeline = [
            {"$match": query},
            {
                "$lookup": {
                    "from": "jobs",
                    "localField": "job_id",
                    "foreignField": "_id",
                    "as": "job_doc"
                }
            },
            {"$unwind": "$job_doc"},
            {
                "$match": {
                    "job_doc.application_deadline": {"$gte": start_date, "$lte": end_date}
                }
            },
            {
                "$lookup": {
                    "from": "companies",
                    "localField": "company_id",
                    "foreignField": "_id",
                    "as": "comp"
                }
            },
            {"$unwind": {"path": "$comp", "preserveNullAndEmptyArrays": True}},
        ]
        
        async for a in db.applications.aggregate(pipeline):
            if company_id and str(a.get("comp", {}).get("_id")) != company_id:
                continue
                
            # As per requirement: "If the student has already applied: Change the title to: Application Deadline rather than: Apply Now"
            title = "Application Deadline" if a.get("status") not in ["Saved", "Planning"] else "Apply Now"
            
            events.append(CalendarEvent(
                id=f"job_deadline:{str(a['job_doc']['_id'])}",
                type=CalendarEventType.JOB_DEADLINE,
                title=title,
                start=a["job_doc"]["application_deadline"],
                all_day=True,
                entity_id=str(a["job_doc"]["_id"]),
                company=a.get("comp", {}).get("name"),
                job=a["job_doc"].get("title"),
                status=a.get("status")
            ))
        return events
