# pyrefly: ignore [missing-import]
from fastapi import APIRouter, Depends, HTTPException, Query, status
from typing import List, Optional, Dict, Any
from app.schemas.company import CompanyCreate, CompanyResponse
from app.repositories.company_repository import CompanyRepository
from app.core.dependencies import get_current_user
from app.schemas.user import UserInDB
from app.db.database import get_db
from pymongo.database import Database

router = APIRouter()

def get_repo(db: Database = Depends(get_db)) -> CompanyRepository:
    return CompanyRepository(db)

@router.post("", response_model=Dict[str, Any], status_code=status.HTTP_201_CREATED)
def create_company(
    company_in: CompanyCreate, 
    repo: CompanyRepository = Depends(get_repo),
    current_user: UserInDB = Depends(get_current_user)
):
    return repo.create(company_in)

@router.get("")
def list_companies(
    search: Optional[str] = None,
    industry: Optional[str] = None,
    company_type: Optional[str] = None,
    location: Optional[str] = None,
    application_status: Optional[str] = None,
    sort: str = "Recently Added",
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100),
    repo: CompanyRepository = Depends(get_repo),
    current_user: UserInDB = Depends(get_current_user)
):
    skip = (page - 1) * limit
    companies, total = repo.list(
        user_id=str(current_user["_id"]),
        search=search, 
        industry=industry,
        company_type=company_type,
        location=location,
        application_status=application_status,
        sort=sort,
        skip=skip, 
        limit=limit
    )
    return {
        "data": companies,
        "pagination": {
            "page": page,
            "limit": limit,
            "total": total,
            "pages": max(1, (total + limit - 1) // limit)
        }
    }

@router.get("/{company_id}")
def get_company(
    company_id: str, 
    repo: CompanyRepository = Depends(get_repo),
    current_user: UserInDB = Depends(get_current_user)
):
    company = repo.get(company_id)
    if not company:
        raise HTTPException(status_code=404, detail="Company not found")
    return company

@router.get("/{company_id}/overview")
def get_company_overview(
    company_id: str, 
    repo: CompanyRepository = Depends(get_repo),
    current_user: UserInDB = Depends(get_current_user)
):
    overview = repo.get_overview(company_id, str(current_user["_id"]))
    if not overview:
        raise HTTPException(status_code=404, detail="Company not found")
    return overview

@router.patch("/{company_id}")
def update_company(
    company_id: str, 
    update_data: dict, 
    repo: CompanyRepository = Depends(get_repo),
    current_user: UserInDB = Depends(get_current_user)
):
    update_data.pop("_id", None)
    update_data.pop("job_count", None)
    
    updated = repo.update(company_id, update_data)
    if not updated:
        raise HTTPException(status_code=404, detail="Company not found")
    return updated

@router.delete("/{company_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_company(
    company_id: str, 
    repo: CompanyRepository = Depends(get_repo),
    current_user: UserInDB = Depends(get_current_user)
):
    success, msg = repo.delete(company_id)
    if not success:
        if "Cannot delete" in msg:
            raise HTTPException(status_code=400, detail=msg)
        raise HTTPException(status_code=404, detail=msg)
    return None
