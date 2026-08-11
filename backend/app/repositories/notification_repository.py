from pymongo.database import Database
from pymongo import IndexModel, ASCENDING, DESCENDING
from typing import Optional, List, Tuple
from bson import ObjectId
from app.schemas.notification import NotificationBase, NotificationCreate, NotificationResponse
from app.schemas.notification_preferences import NotificationPreferencesBase, NotificationPreferencesCreate, NotificationPreferencesResponse
from datetime import datetime, timezone

class NotificationRepository:
    def __init__(self, db: Database):
        self.collection = db.notifications
        self.preferences_collection = db.notification_preferences
        
        # Create indexes
        self.collection.create_indexes([
            IndexModel([("user_id", ASCENDING), ("is_read", ASCENDING), ("created_at", DESCENDING)]),
            IndexModel([("user_id", ASCENDING), ("created_at", DESCENDING)]),
            IndexModel([("reminder_key", ASCENDING)], unique=True, sparse=True),
        ])
        self.preferences_collection.create_index("user_id", unique=True)

    def create(self, notification_in: NotificationCreate) -> NotificationResponse:
        data = notification_in.model_dump()
        now = datetime.now(timezone.utc)
        data["created_at"] = now
        
        # ensure enums are converted to strings if needed by pymongo, dump usually handles it
        result = self.collection.insert_one(data)
        data["_id"] = result.inserted_id
        return NotificationResponse(**data)

    def get_by_reminder_key(self, reminder_key: str) -> Optional[NotificationResponse]:
        data = self.collection.find_one({"reminder_key": reminder_key})
        return NotificationResponse(**data) if data else None

    def list_by_user(
        self, user_id: str, page: int = 1, limit: int = 20, is_read: Optional[bool] = None
    ) -> Tuple[List[NotificationResponse], int]:
        query = {"user_id": ObjectId(user_id)}
        if is_read is not None:
            query["is_read"] = is_read
            
        # exclude expired notifications
        now = datetime.now(timezone.utc)
        query["$or"] = [{"expires_at": {"$gt": now}}, {"expires_at": None}]

        total = self.collection.count_documents(query)
        cursor = self.collection.find(query).sort("created_at", DESCENDING).skip((page - 1) * limit).limit(limit)
        
        notifications = [NotificationResponse(**doc) for doc in cursor]
        return notifications, total

    def count_unread(self, user_id: str) -> int:
        now = datetime.now(timezone.utc)
        query = {
            "user_id": ObjectId(user_id),
            "is_read": False,
            "$or": [{"expires_at": {"$gt": now}}, {"expires_at": None}]
        }
        return self.collection.count_documents(query)

    def mark_as_read(self, user_id: str, notification_id: str) -> Optional[NotificationResponse]:
        now = datetime.now(timezone.utc)
        result = self.collection.find_one_and_update(
            {"_id": ObjectId(notification_id), "user_id": ObjectId(user_id)},
            {"$set": {"is_read": True, "read_at": now}},
            return_document=True
        )
        return NotificationResponse(**result) if result else None

    def mark_all_as_read(self, user_id: str) -> int:
        now = datetime.now(timezone.utc)
        result = self.collection.update_many(
            {"user_id": ObjectId(user_id), "is_read": False},
            {"$set": {"is_read": True, "read_at": now}}
        )
        return result.modified_count

    def delete(self, user_id: str, notification_id: str) -> bool:
        result = self.collection.delete_one({"_id": ObjectId(notification_id), "user_id": ObjectId(user_id)})
        return result.deleted_count > 0

    # Preferences methods
    def get_preferences(self, user_id: str) -> NotificationPreferencesResponse:
        prefs = self.preferences_collection.find_one({"user_id": ObjectId(user_id)})
        if not prefs:
            # Create default preferences
            now = datetime.now(timezone.utc)
            default_prefs = {
                "user_id": ObjectId(user_id),
                "interview_reminders": True,
                "assessment_reminders": True,
                "job_deadline_reminders": True,
                "preparation_reminders": True,
                "status_change_notifications": True,
                "follow_up_reminders": True,
                "in_app_enabled": True,
                "email_enabled": False,
                "created_at": now,
                "updated_at": now
            }
            result = self.preferences_collection.insert_one(default_prefs)
            default_prefs["_id"] = result.inserted_id
            return NotificationPreferencesResponse(**default_prefs)
            
        return NotificationPreferencesResponse(**prefs)

    def update_preferences(self, user_id: str, update_data: dict) -> NotificationPreferencesResponse:
        update_data["updated_at"] = datetime.now(timezone.utc)
        # We use upsert=True just in case they don't have preferences yet
        result = self.preferences_collection.find_one_and_update(
            {"user_id": ObjectId(user_id)},
            {"$set": update_data},
            upsert=True,
            return_document=True
        )
        # If upserted, it might not have created_at
        if "created_at" not in result:
            self.preferences_collection.update_one(
                {"_id": result["_id"]},
                {"$set": {"created_at": update_data["updated_at"]}}
            )
            result["created_at"] = update_data["updated_at"]
            
        return NotificationPreferencesResponse(**result)
