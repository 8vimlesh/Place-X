from fastapi import APIRouter, Depends, Query, HTTPException, status
from datetime import datetime
from typing import List, Optional

from app.core.dependencies import get_current_user
from app.schemas.calendar import CalendarResponse, CalendarEventType
from app.services.calendar_service import CalendarService

router = APIRouter(prefix="/calendar", tags=["calendar"])

@router.get("/events", response_model=CalendarResponse)
async def get_calendar_events(
    start: datetime = Query(..., description="Start date for events (ISO format)"),
    end: datetime = Query(..., description="End date for events (ISO format)"),
    types: Optional[List[CalendarEventType]] = Query(None, description="Filter by event types"),
    company_id: Optional[str] = Query(None, description="Filter by company ID"),
    application_id: Optional[str] = Query(None, description="Filter by application ID"),
    limit: int = Query(500, description="Max number of events to return"),
    current_user: dict = Depends(get_current_user)
):
    try:
        response = await CalendarService.get_events(
            user_id=current_user["_id"],
            start_date=start,
            end_date=end,
            types=types,
            company_id=company_id,
            application_id=application_id
        )
        
        # Enforce limit as requested
        if len(response.events) > limit:
            response.events = response.events[:limit]
            
        return response
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to fetch calendar events: {str(e)}"
        )
