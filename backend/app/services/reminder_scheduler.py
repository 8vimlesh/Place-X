import asyncio
from datetime import datetime, timedelta, timezone
from pymongo import MongoClient
import logging
from app.db.database import get_db, db_manager
from app.repositories.notification_repository import NotificationRepository
from app.services.notification_service import NotificationService
from app.schemas.notification import NotificationCreate, NotificationType, NotificationPriority
from app.core.config import settings
from bson import ObjectId

logger = logging.getLogger(__name__)

# Configurable timings (can be moved to settings if needed)
INTERVIEW_REMINDERS = [timedelta(hours=24), timedelta(hours=1)]
ASSESSMENT_REMINDERS = [timedelta(hours=24), timedelta(hours=1)]
JOB_DEADLINE_REMINDERS = [timedelta(hours=72), timedelta(hours=24)]
PREPARATION_REMINDERS = [timedelta(hours=24)]

class ReminderScheduler:
    def __init__(self, db):
        self.db = db
        repo = NotificationRepository(self.db)
        self.notification_service = NotificationService(repo)

    async def process_interviews(self):
        now = datetime.now(timezone.utc)
        # Find interviews scheduled in the future that are not completed or cancelled
        # Assuming status might be stored, for now just check date > now
        # You'll need to adapt to your exact Interview schema. Assuming 'scheduled_at' or 'date'
        
        # We will look for interviews between now and now + 25 hours
        max_time = now + timedelta(hours=25)
        interviews = self.db.interviews.find({
            "scheduled_at": {"$gt": now, "$lt": max_time}
        })
        
        for interview in interviews:
            scheduled_at = interview.get("scheduled_at")
            if not scheduled_at:
                continue
                
            # ensure scheduled_at is aware
            if scheduled_at.tzinfo is None:
                scheduled_at = scheduled_at.replace(tzinfo=timezone.utc)
                
            time_diff = scheduled_at - now
            
            for reminder in INTERVIEW_REMINDERS:
                # If we are within a 15-minute window of the reminder time
                if reminder - timedelta(minutes=15) <= time_diff <= reminder + timedelta(minutes=15):
                    hours = int(reminder.total_seconds() / 3600)
                    key = f"INTERVIEW:{str(interview['_id'])}:{hours}H"
                    
                    notification = NotificationCreate(
                        user_id=interview["user_id"],
                        type=NotificationType.INTERVIEW_UPCOMING if hours > 1 else NotificationType.INTERVIEW_TODAY,
                        title=f"Interview in {hours} hour{'s' if hours > 1 else ''}",
                        message=f"Upcoming interview for {interview.get('type', 'Role')}",
                        priority=NotificationPriority.HIGH if hours <= 24 else NotificationPriority.NORMAL,
                        entity_type="interview",
                        entity_id=interview["_id"],
                        reminder_key=key,
                        expires_at=scheduled_at
                    )
                    try:
                        self.notification_service.create_notification(notification)
                    except Exception as e:
                        logger.error(f"Failed to create notification for interview {interview['_id']}: {e}")

    async def process_assessments(self):
        now = datetime.now(timezone.utc)
        max_time = now + timedelta(hours=25)
        
        # assuming 'deadline' or 'due_date'
        assessments = self.db.assessments.find({
            "deadline": {"$gt": now, "$lt": max_time},
            "status": {"$nin": ["Completed", "Missed", "Cancelled"]}
        })
        
        for assessment in assessments:
            deadline = assessment.get("deadline")
            if not deadline:
                continue
            if deadline.tzinfo is None:
                deadline = deadline.replace(tzinfo=timezone.utc)
                
            time_diff = deadline - now
            
            for reminder in ASSESSMENT_REMINDERS:
                if reminder - timedelta(minutes=15) <= time_diff <= reminder + timedelta(minutes=15):
                    hours = int(reminder.total_seconds() / 3600)
                    key = f"ASSESSMENT:{str(assessment['_id'])}:{hours}H"
                    
                    notification = NotificationCreate(
                        user_id=assessment["user_id"],
                        type=NotificationType.ASSESSMENT_UPCOMING if hours > 1 else NotificationType.ASSESSMENT_DUE,
                        title=f"Assessment due in {hours} hour{'s' if hours > 1 else ''}",
                        message=f"Upcoming assessment for {assessment.get('title', 'Role')}",
                        priority=NotificationPriority.HIGH if hours <= 24 else NotificationPriority.NORMAL,
                        entity_type="assessment",
                        entity_id=assessment["_id"],
                        reminder_key=key,
                        expires_at=deadline
                    )
                    try:
                        self.notification_service.create_notification(notification)
                    except Exception as e:
                        logger.error(f"Failed to create notification for assessment {assessment['_id']}: {e}")

    async def process_preparation_tasks(self):
        now = datetime.now(timezone.utc)
        # Upcoming
        max_time = now + timedelta(hours=25)
        tasks = self.db.preparation_tasks.find({
            "deadline": {"$gt": now, "$lt": max_time},
            "status": {"$in": ["Todo", "In Progress"]}
        })
        
        for task in tasks:
            deadline = task.get("deadline")
            if not deadline:
                continue
            if deadline.tzinfo is None:
                deadline = deadline.replace(tzinfo=timezone.utc)
                
            time_diff = deadline - now
            for reminder in PREPARATION_REMINDERS:
                if reminder - timedelta(minutes=15) <= time_diff <= reminder + timedelta(minutes=15):
                    hours = int(reminder.total_seconds() / 3600)
                    key = f"TASK:{str(task['_id'])}:{hours}H"
                    
                    notification = NotificationCreate(
                        user_id=task["user_id"],
                        type=NotificationType.PREPARATION_DUE,
                        title="Preparation task due tomorrow",
                        message=f"Task: {task.get('title')}",
                        priority=NotificationPriority.NORMAL,
                        entity_type="preparation_task",
                        entity_id=task["_id"],
                        reminder_key=key,
                        expires_at=deadline + timedelta(days=7) # expire after a week
                    )
                    self.notification_service.create_notification(notification)
                    
        # Overdue
        overdue_tasks = self.db.preparation_tasks.find({
            "deadline": {"$lt": now},
            "status": {"$in": ["Todo", "In Progress"]}
        })
        
        for task in overdue_tasks:
            key = f"TASK:{str(task['_id'])}:OVERDUE"
            notification = NotificationCreate(
                user_id=task["user_id"],
                type=NotificationType.PREPARATION_OVERDUE,
                title="Preparation task overdue",
                message=f"Task: {task.get('title')}",
                priority=NotificationPriority.HIGH,
                entity_type="preparation_task",
                entity_id=task["_id"],
                reminder_key=key
            )
            self.notification_service.create_notification(notification)

    async def process_follow_ups(self):
        now = datetime.now(timezone.utc)
        max_time = now + timedelta(hours=25)
        
        applications = self.db.applications.find({
            "follow_up_at": {"$gt": now, "$lt": max_time}
        })
        
        for app in applications:
            follow_up = app.get("follow_up_at")
            if not follow_up:
                continue
            if follow_up.tzinfo is None:
                follow_up = follow_up.replace(tzinfo=timezone.utc)
                
            time_diff = follow_up - now
            if timedelta(hours=24) - timedelta(minutes=15) <= time_diff <= timedelta(hours=24) + timedelta(minutes=15):
                # Using timestamp in key to allow multiple follow ups over time if user changes the date
                ts = int(follow_up.timestamp())
                key = f"APPLICATION:{str(app['_id'])}:FOLLOWUP:{ts}"
                
                notification = NotificationCreate(
                    user_id=app["user_id"],
                    type=NotificationType.FOLLOW_UP_DUE,
                    title="Follow-up reminder",
                    message="You planned to follow up today.",
                    priority=NotificationPriority.NORMAL,
                    entity_type="application",
                    entity_id=app["_id"],
                    reminder_key=key,
                    expires_at=follow_up + timedelta(days=7)
                )
                self.notification_service.create_notification(notification)


async def reminder_worker():
    logger.info("Starting reminder background worker")
    # Small delay to ensure DB is connected before first run
    await asyncio.sleep(10)
    
    while True:
        try:
            logger.info("Running reminder jobs...")
            if db_manager.client is not None:
                db = get_db()
                scheduler = ReminderScheduler(db)
                await scheduler.process_interviews()
                await scheduler.process_assessments()
                await scheduler.process_preparation_tasks()
                await scheduler.process_follow_ups()
            else:
                logger.warning("MongoDB client is not initialized, skipping reminder run.")
        except Exception as e:
            logger.error(f"Error in reminder worker: {e}")
            
        # Run every 15 minutes
        await asyncio.sleep(15 * 60)

# Global task reference to prevent garbage collection
_worker_task = None

def start_scheduler():
    global _worker_task
    _worker_task = asyncio.create_task(reminder_worker())

def stop_scheduler():
    global _worker_task
    if _worker_task:
        _worker_task.cancel()
