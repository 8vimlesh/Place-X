import asyncio
from datetime import datetime, timezone, timedelta
from typing import Dict, Any

from app.repositories.dashboard_repository import DashboardRepository
from app.services.calendar_service import CalendarService
from app.schemas.dashboard import (
    DashboardOverview,
    DashboardGreeting,
    DashboardSnapshot,
    PipelineMiniView,
    AttentionRequiredItem,
    TodayScheduleItem,
    ActiveApplicationItem,
    UpcomingEventItem,
    PreparationProgress,
    PriorityPreparationTask,
    SkillReadiness,
    RecentActivityItem,
    NotificationPreview,
    SavedJobItem,
    RecommendedOpportunityItem,
    DeadlineWatchItem,
    PlacementInsight
)

class DashboardService:
    def __init__(self, repository: DashboardRepository):
        self.repository = repository

    async def get_overview(self, user_id: str, current_user: dict) -> DashboardOverview:
        # Run repository methods in a threadpool to avoid blocking since pymongo is synchronous
        loop = asyncio.get_event_loop()
        
        def fetch_repo_data():
            stats, pipeline = self.repository.get_stats_and_pipeline(user_id)
            active_apps = self.repository.get_active_applications(user_id)
            prep_summary, prep_tasks = self.repository.get_preparation_summary(user_id)
            skills = self.repository.get_skill_readiness(user_id)
            activity = self.repository.get_recent_activity(user_id)
            notifications = self.repository.get_notifications(user_id)
            saved_jobs = self.repository.get_saved_jobs(user_id)
            opportunities = self.repository.get_recommended_jobs(user_id)
            insight = self.repository.get_insight(user_id)
            return {
                "stats": stats,
                "pipeline": pipeline,
                "active_apps": active_apps,
                "prep_summary": prep_summary,
                "prep_tasks": prep_tasks,
                "skills": skills,
                "activity": activity,
                "notifications": notifications,
                "saved_jobs": saved_jobs,
                "opportunities": opportunities,
                "insight": insight
            }
            
        repo_task = loop.run_in_executor(None, fetch_repo_data)
        
        # Calendar tasks are async motor calls inside calendar_service
        now = datetime.now(timezone.utc)
        start_of_day = now.replace(hour=0, minute=0, second=0, microsecond=0)
        end_of_day = now.replace(hour=23, minute=59, second=59, microsecond=999999)
        next_month = now + timedelta(days=30)
        
        today_calendar_task = CalendarService.get_events(user_id, start_of_day, end_of_day)
        upcoming_calendar_task = CalendarService.get_events(user_id, now, next_month)

        repo_data, today_events, upcoming_events = await asyncio.gather(
            repo_task, 
            today_calendar_task, 
            upcoming_calendar_task
        )
        
        # Construct specific components
        greeting = DashboardGreeting(name=current_user.get("first_name", "Student") or current_user.get("email", "Student").split("@")[0])
        
        snapshot = DashboardSnapshot(
            applications=repo_data["stats"]["total_applications"],
            shortlisted=repo_data["stats"]["shortlisted"],
            interviews=repo_data["stats"]["interviews"],
            selected=repo_data["stats"]["selected"],
            shortlist_rate=repo_data["stats"]["shortlist_rate"],
            interview_rate=repo_data["stats"]["interview_rate"],
            selection_rate=repo_data["stats"]["selection_rate"],
        )
        
        pipeline = PipelineMiniView(**repo_data["pipeline"])
        
        active_apps = []
        for app in repo_data["active_apps"]:
            active_apps.append(ActiveApplicationItem(
                id=app["_id"],
                company_name=app.get("company", {}).get("name", "Unknown"),
                role=app.get("job", {}).get("title", "Unknown"),
                status=app["status"],
                updated_at=app.get("updated_at", app["created_at"])
            ))

        prep_summary = PreparationProgress(**repo_data["prep_summary"])
        priority_prep = []
        for p in repo_data["prep_tasks"]:
            priority_prep.append(PriorityPreparationTask(
                id=p["_id"],
                title=p["title"],
                priority=p["priority"],
                company_name=p.get("company", {}).get("name", None),
                due_date=p.get("deadline")
            ))
            
        skills_ready = SkillReadiness(**repo_data["skills"])
        
        activity = []
        for a in repo_data["activity"]:
            activity.append(RecentActivityItem(
                id=str(a["_id"]),
                type=a.get("type", "UNKNOWN"),
                title=a.get("title", "Activity"),
                description=a.get("description"),
                date=a.get("created_at")
            ))
            
        notifications = []
        for n in repo_data["notifications"]:
            notifications.append(NotificationPreview(
                id=n["_id"],
                title=n.get("title", "Notification"),
                message=n.get("message", ""),
                type=n.get("type", "info"),
                created_at=n.get("created_at"),
                read=n.get("read", False)
            ))
            
        saved_jobs = []
        for s in repo_data["saved_jobs"]:
            saved_jobs.append(SavedJobItem(
                id=s["job"]["_id"],
                company_name=s.get("company", {}).get("name", "Unknown"),
                role=s.get("job", {}).get("title", "Unknown"),
                deadline=s["job"].get("application_deadline")
            ))
            
        opportunities = []
        for o in repo_data["opportunities"]:
            reasons = o.get("_relevance_reasons", ["Based on your preferences"])
            opportunities.append(RecommendedOpportunityItem(
                id=o["_id"],
                company_name=o.get("company", {}).get("name", "Unknown"),
                role=o.get("title", "Unknown"),
                match_reason=reasons[0] if reasons else "Based on your preferences"
            ))
            
        insight = None
        if repo_data["insight"]:
            insight = PlacementInsight(**repo_data["insight"])

        # Map calendar events
        today_schedule = []
        attention_required = []
        deadlines = []
        
        for e in today_events.events:
            today_schedule.append(TodayScheduleItem(
                id=e.id,
                type=e.type.value,
                title=e.title,
                company_name=e.company,
                role=e.job,
                start_date=e.start,
                end_date=e.end,
                all_day=e.all_day
            ))
            
        # Upcoming limited to 8 events in future, removing today ones if they are in the past
        upcoming_mapped = []
        for e in upcoming_events.events:
            # Check attention required (due in next 24 hours)
            if e.start and now <= e.start.replace(tzinfo=timezone.utc) <= (now + timedelta(hours=24)):
                msg = f"Due tomorrow at {e.start.strftime('%I:%M %p')}" if not e.all_day else "Due tomorrow"
                if e.start.replace(tzinfo=timezone.utc).date() == now.date():
                    msg = "Due today"
                    
                attention_required.append(AttentionRequiredItem(
                    id=e.id,
                    type=e.type.value,
                    title=e.title,
                    company_name=e.company,
                    role=e.job,
                    due_date=e.start,
                    message=msg
                ))
            
            # Deadlines
            if e.type.value in ["JOB_DEADLINE", "ASSESSMENT", "PREPARATION_TASK"] and e.start and e.start.replace(tzinfo=timezone.utc) > now:
                deadlines.append(DeadlineWatchItem(
                    id=e.id,
                    type=e.type.value,
                    title=e.title,
                    company_name=e.company,
                    date=e.start
                ))
                
            if e.start and e.start.replace(tzinfo=timezone.utc) > now:
                upcoming_mapped.append(UpcomingEventItem(
                    id=e.id,
                    type=e.type.value,
                    title=e.title,
                    company_name=e.company,
                    role=e.job,
                    date=e.start
                ))
                
        # Also add overdue tasks to attention required
        for t in repo_data["prep_tasks"]:
            if t.get("deadline") and t["deadline"].replace(tzinfo=timezone.utc) < now and t.get("status") != "Completed":
                attention_required.append(AttentionRequiredItem(
                    id=str(t["_id"]),
                    type="PREPARATION_TASK",
                    title=t["title"],
                    company_name=t.get("company", {}).get("name"),
                    due_date=t["deadline"],
                    message="Overdue preparation task"
                ))

        deadlines.sort(key=lambda x: x.date)
        upcoming_mapped.sort(key=lambda x: x.date)
        
        return DashboardOverview(
            greeting=greeting,
            snapshot=snapshot,
            attention_required=attention_required[:5],
            today_schedule=today_schedule,
            active_applications=active_apps,
            pipeline=pipeline,
            upcoming=upcoming_mapped[:8],
            preparation=prep_summary,
            priority_preparation_tasks=priority_prep,
            skills=skills_ready,
            recent_activity=activity,
            notifications=notifications,
            saved_jobs=saved_jobs,
            opportunities=opportunities,
            deadlines=deadlines[:3],
            insight=insight
        )
