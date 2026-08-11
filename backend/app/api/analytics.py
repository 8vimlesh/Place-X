from fastapi import APIRouter, Depends, Query, HTTPException
from fastapi.responses import StreamingResponse
from app.repositories.analytics_repository import AnalyticsRepository
from app.core.dependencies import get_current_user
from app.schemas.user import UserInDB
from app.schemas.analytics import AnalyticsOverview
from app.db.database import get_db
from pymongo.database import Database
import io
import csv

router = APIRouter()

def get_repo(db: Database = Depends(get_db)) -> AnalyticsRepository:
    return AnalyticsRepository(db)

@router.get("/overview", response_model=AnalyticsOverview)
def get_analytics_overview(
    range: str = Query("6m", description="3m, 6m, 12m, all"),
    company_id: str = Query(None),
    source: str = Query(None),
    repo: AnalyticsRepository = Depends(get_repo),
    current_user: UserInDB = Depends(get_current_user)
):
    filters = {}
    if company_id: filters["company_id"] = company_id
    if source: filters["source"] = source
    
    return repo.get_overview(str(current_user["_id"]), range, filters)

@router.get("/export")
def export_analytics(
    range: str = Query("6m", description="3m, 6m, 12m, all"),
    repo: AnalyticsRepository = Depends(get_repo),
    current_user: UserInDB = Depends(get_current_user)
):
    """
    Exports application history to CSV
    """
    date_filter = repo._get_date_match(range)
    query = {"user_id": current_user["_id"]}
    if date_filter:
        query.update(date_filter)
        
    pipeline = [
        {"$match": query},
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
        {"$project": {
            "applied_date": 1,
            "status": 1,
            "source": 1,
            "company": "$company.name",
            "job_title": "$job.title",
            "job_type": "$job.job_type",
            "work_mode": "$job.work_mode"
        }},
        {"$sort": {"applied_date": -1}}
    ]
    
    results = list(repo.applications.aggregate(pipeline))
    
    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow([
        "Applied Date", "Company", "Job Title", "Job Type", 
        "Work Mode", "Status", "Source"
    ])
    
    for row in results:
        applied_date = row.get("applied_date")
        date_str = applied_date.strftime("%Y-%m-%d %H:%M") if applied_date else ""
        writer.writerow([
            date_str,
            row.get("company", "Unknown"),
            row.get("job_title", "Unknown"),
            row.get("job_type", "Unknown"),
            row.get("work_mode", "Unknown"),
            row.get("status", "Unknown"),
            row.get("source", "Unknown")
        ])
        
    output.seek(0)
    
    return StreamingResponse(
        iter([output.getvalue()]), 
        media_type="text/csv", 
        headers={"Content-Disposition": f"attachment; filename=placement_analytics_{range}.csv"}
    )
