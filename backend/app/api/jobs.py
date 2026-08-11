from fastapi import APIRouter, Depends, HTTPException, Query, status
from typing import Optional, Dict, Any, List
from app.schemas.job import JobCreate, JobIntelligenceResponse
from app.repositories.job_repository import JobRepository
from app.repositories.company_repository import CompanyRepository
from app.services.job_service import JobService
from app.core.dependencies import get_current_user
from app.schemas.user import UserInDB
from app.db.database import get_db
from pymongo.database import Database

router = APIRouter()

def get_repo(db: Database = Depends(get_db)) -> JobRepository:
    return JobRepository(db)
    
def get_company_repo(db: Database = Depends(get_db)) -> CompanyRepository:
    return CompanyRepository(db)

def get_job_service(repo: JobRepository = Depends(get_repo), db: Database = Depends(get_db)) -> JobService:
    return JobService(repo, db)

@router.post("", status_code=status.HTTP_201_CREATED)
def create_job(
    job_in: JobCreate, 
    repo: JobRepository = Depends(get_repo),
    comp_repo: CompanyRepository = Depends(get_company_repo),
    current_user: UserInDB = Depends(get_current_user)
):
    if not comp_repo.get(str(job_in.company_id)):
        raise HTTPException(status_code=400, detail="Invalid company_id. Company does not exist.")
    
    # Optional duplicate check before creation (if source relies on it)
    if job_in.external_job_id:
        dup = repo.find_duplicate_job(job_in.title.strip().lower(), job_in.company_id, job_in.locations[0] if job_in.locations else "", job_in.external_job_id)
        if dup:
            raise HTTPException(status_code=409, detail="Duplicate job detected")

    return repo.create(job_in)

@router.get("")
def list_jobs(
    q: Optional[str] = None,
    location: Optional[str] = None,
    job_type: Optional[str] = None,
    work_mode: Optional[str] = None,
    experience: Optional[str] = None, # Left for future expansion in repo
    company_id: Optional[str] = None,
    skills: Optional[List[str]] = Query(None),
    salary_min: Optional[int] = None,
    salary_max: Optional[int] = None,
    application_status: Optional[str] = None,
    deadline: Optional[str] = None,
    sort: str = "Relevance",
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100),
    repo: JobRepository = Depends(get_repo),
    current_user: UserInDB = Depends(get_current_user)
):
    skip = (page - 1) * limit
    jobs, total = repo.search_jobs(
        user_id=str(current_user["_id"]),
        search=q, 
        company_id=company_id, 
        job_type=job_type, 
        work_mode=work_mode, 
        location=location,
        skills=skills,
        salary_min=salary_min,
        salary_max=salary_max,
        application_status=application_status,
        deadline=deadline,
        sort=sort,
        skip=skip, 
        limit=limit
    )
    return {
        "data": jobs,
        "pagination": {
            "page": page,
            "limit": limit,
            "total": total,
            "pages": max(1, (total + limit - 1) // limit)
        }
    }

@router.get("/{job_id}")
def get_job(job_id: str, repo: JobRepository = Depends(get_repo)):
    job = repo.get(job_id)
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    return job

@router.get("/{job_id}/overview")
def get_job_overview(
    job_id: str, 
    repo: JobRepository = Depends(get_repo),
    current_user: UserInDB = Depends(get_current_user)
):
    overview = repo.get_overview(job_id, str(current_user["_id"]))
    if not overview:
        raise HTTPException(status_code=404, detail="Job not found")
    return overview

@router.get("/{job_id}/skill-gap")
def get_job_skill_gap(
    job_id: str,
    repo: JobRepository = Depends(get_repo),
    current_user: UserInDB = Depends(get_current_user)
):
    gap = repo.get_skill_gap(str(current_user["_id"]), job_id)
    if not gap:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Job not found")
    return gap

@router.get("/{job_id}/intelligence", response_model=JobIntelligenceResponse)
def get_job_intelligence(
    job_id: str,
    job_service: JobService = Depends(get_job_service),
    current_user: UserInDB = Depends(get_current_user)
):
    intel = job_service.get_job_intelligence(job_id, str(current_user["_id"]))
    if not intel:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Job not found or invalid user")
    return intel

@router.get("/{job_id}/application-status")
def get_job_application_status(
    job_id: str,
    job_service: JobService = Depends(get_job_service),
    current_user: UserInDB = Depends(get_current_user)
):
    intel = job_service.get_job_intelligence(job_id, str(current_user["_id"]))
    if not intel:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Job not found")
    return intel.application_status

@router.patch("/{job_id}")
def update_job(
    job_id: str, 
    update_data: dict, 
    repo: JobRepository = Depends(get_repo),
    current_user: UserInDB = Depends(get_current_user)
):
    update_data.pop("_id", None)
    update_data.pop("company", None)
    
    updated = repo.update(job_id, update_data)
    if not updated:
        raise HTTPException(status_code=404, detail="Job not found")
    return updated

@router.delete("/{job_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_job(
    job_id: str, 
    repo: JobRepository = Depends(get_repo),
    current_user: UserInDB = Depends(get_current_user)
):
    if not repo.delete(job_id):
        raise HTTPException(status_code=404, detail="Job not found")
    return None

@router.post("/{job_id}/save", status_code=status.HTTP_200_OK)
def save_job(
    job_id: str,
    repo: JobRepository = Depends(get_repo),
    current_user: UserInDB = Depends(get_current_user)
):
    if not repo.bookmark(str(current_user["_id"]), job_id):
        raise HTTPException(status_code=400, detail="Could not save job.")
    return {"status": "success"}

@router.delete("/{job_id}/save", status_code=status.HTTP_204_NO_CONTENT)
def unsave_job(
    job_id: str,
    repo: JobRepository = Depends(get_repo),
    current_user: UserInDB = Depends(get_current_user)
):
    repo.remove_bookmark(str(current_user["_id"]), job_id)
    return None
