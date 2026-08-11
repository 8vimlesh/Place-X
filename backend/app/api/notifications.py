from fastapi import APIRouter, Depends, HTTPException, Query, status
from typing import List, Optional, Any
from pymongo.database import Database
from app.db.database import get_db
from app.core.dependencies import get_current_user
from app.schemas.user import UserInDB
from app.schemas.notification import NotificationResponse
from app.schemas.notification_preferences import NotificationPreferencesResponse, NotificationPreferencesUpdate
from app.repositories.notification_repository import NotificationRepository
from app.services.notification_service import NotificationService

router = APIRouter()

def get_notification_service(db: Database = Depends(get_db)) -> NotificationService:
    repo = NotificationRepository(db)
    return NotificationService(repo)

@router.get("", response_model=Any)
def list_notifications(
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100),
    is_read: Optional[bool] = Query(None),
    service: NotificationService = Depends(get_notification_service),
    current_user: UserInDB = Depends(get_current_user)
):
    notifications, total = service.list_user_notifications(
        str(current_user.id), page, limit, is_read
    )
    pages = (total + limit - 1) // limit if total > 0 else 0
    
    return {
        "data": notifications,
        "pagination": {
            "page": page,
            "limit": limit,
            "total": total,
            "pages": pages
        }
    }

@router.get("/unread-count")
def get_unread_count(
    service: NotificationService = Depends(get_notification_service),
    current_user: UserInDB = Depends(get_current_user)
):
    count = service.get_unread_count(str(current_user.id))
    return {"unread_count": count}

@router.patch("/read-all")
def mark_all_as_read(
    service: NotificationService = Depends(get_notification_service),
    current_user: UserInDB = Depends(get_current_user)
):
    count = service.mark_all_as_read(str(current_user.id))
    return {"message": f"{count} notifications marked as read"}

@router.patch("/{notification_id}/read", response_model=NotificationResponse)
def mark_notification_read(
    notification_id: str,
    service: NotificationService = Depends(get_notification_service),
    current_user: UserInDB = Depends(get_current_user)
):
    notification = service.mark_as_read(str(current_user.id), notification_id)
    if not notification:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Notification not found"
        )
    return notification

@router.delete("/{notification_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_notification(
    notification_id: str,
    service: NotificationService = Depends(get_notification_service),
    current_user: UserInDB = Depends(get_current_user)
):
    success = service.delete_notification(str(current_user.id), notification_id)
    if not success:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Notification not found"
        )
    return None

# Preferences endpoints
@router.get("/preferences", response_model=NotificationPreferencesResponse)
def get_preferences(
    service: NotificationService = Depends(get_notification_service),
    current_user: UserInDB = Depends(get_current_user)
):
    return service.get_preferences(str(current_user.id))

@router.patch("/preferences", response_model=NotificationPreferencesResponse)
def update_preferences(
    update_data: NotificationPreferencesUpdate,
    service: NotificationService = Depends(get_notification_service),
    current_user: UserInDB = Depends(get_current_user)
):
    return service.update_preferences(str(current_user.id), update_data)
