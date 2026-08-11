from fastapi import APIRouter, Depends
from app.core.dependencies import get_db, get_current_user
from app.repositories.dashboard_repository import DashboardRepository
from app.services.dashboard_service import DashboardService
from app.schemas.dashboard import DashboardOverview
from pymongo.database import Database

router = APIRouter()

def get_dashboard_service(db: Database = Depends(get_db)) -> DashboardService:
    repo = DashboardRepository(db)
    return DashboardService(repo)

@router.get("/overview", response_model=DashboardOverview)
async def get_dashboard_overview(
    service: DashboardService = Depends(get_dashboard_service),
    current_user: dict = Depends(get_current_user)
):
    return await service.get_overview(str(current_user["_id"]), current_user)
