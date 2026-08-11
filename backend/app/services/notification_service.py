from typing import Optional, List, Tuple
from app.repositories.notification_repository import NotificationRepository
from app.schemas.notification import NotificationCreate, NotificationResponse, NotificationType
from app.schemas.notification_preferences import NotificationPreferencesUpdate, NotificationPreferencesResponse

class NotificationService:
    def __init__(self, notification_repo: NotificationRepository):
        self.repo = notification_repo

    def create_notification(self, notification_in: NotificationCreate) -> Optional[NotificationResponse]:
        # Check idempotency if reminder_key is provided
        if notification_in.reminder_key:
            existing = self.repo.get_by_reminder_key(notification_in.reminder_key)
            if existing:
                return existing

        # Check preferences before creating
        prefs = self.repo.get_preferences(str(notification_in.user_id))
        
        # Determine if we should create based on type and preferences
        should_create = True
        
        # Ensure we're checking string value since NotificationType is a string Enum
        n_type = str(notification_in.type.value) if hasattr(notification_in.type, 'value') else str(notification_in.type)
        
        if n_type in [NotificationType.INTERVIEW_UPCOMING.value, NotificationType.INTERVIEW_TODAY.value]:
            should_create = prefs.interview_reminders
        elif n_type in [NotificationType.ASSESSMENT_UPCOMING.value, NotificationType.ASSESSMENT_DUE.value]:
            should_create = prefs.assessment_reminders
        elif n_type == NotificationType.JOB_DEADLINE.value:
            should_create = prefs.job_deadline_reminders
        elif n_type in [NotificationType.PREPARATION_DUE.value, NotificationType.PREPARATION_OVERDUE.value]:
            should_create = prefs.preparation_reminders
        elif n_type == NotificationType.APPLICATION_STATUS_CHANGED.value:
            should_create = prefs.status_change_notifications
        elif n_type == NotificationType.FOLLOW_UP_DUE.value:
            should_create = prefs.follow_up_reminders

        if not should_create:
            return None

        return self.repo.create(notification_in)

    def list_user_notifications(
        self, user_id: str, page: int = 1, limit: int = 20, is_read: Optional[bool] = None
    ) -> Tuple[List[NotificationResponse], int]:
        return self.repo.list_by_user(user_id, page, limit, is_read)

    def get_unread_count(self, user_id: str) -> int:
        return self.repo.count_unread(user_id)

    def mark_as_read(self, user_id: str, notification_id: str) -> Optional[NotificationResponse]:
        return self.repo.mark_as_read(user_id, notification_id)

    def mark_all_as_read(self, user_id: str) -> int:
        return self.repo.mark_all_as_read(user_id)

    def delete_notification(self, user_id: str, notification_id: str) -> bool:
        return self.repo.delete(user_id, notification_id)

    def get_preferences(self, user_id: str) -> NotificationPreferencesResponse:
        return self.repo.get_preferences(user_id)

    def update_preferences(
        self, user_id: str, update_data: NotificationPreferencesUpdate
    ) -> NotificationPreferencesResponse:
        update_dict = update_data.model_dump(exclude_unset=True)
        if not update_dict:
            return self.repo.get_preferences(user_id)
        return self.repo.update_preferences(user_id, update_dict)
