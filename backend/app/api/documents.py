from fastapi import APIRouter, Depends, HTTPException, Query, status, UploadFile, File, Form
from fastapi.responses import FileResponse
from typing import Optional
from app.schemas.document import DocumentCreate
from app.repositories.document_repository import DocumentRepository
from app.core.dependencies import get_current_user
from app.schemas.user import UserInDB
from app.db.database import get_db
from app.core.storage import get_storage_provider, StorageProvider
from pymongo.database import Database
import os

router = APIRouter()

def get_repo(db: Database = Depends(get_db)) -> DocumentRepository:
    return DocumentRepository(db)

@router.get("/stats")
def get_document_stats(
    repo: DocumentRepository = Depends(get_repo),
    current_user: UserInDB = Depends(get_current_user)
):
    return repo.get_stats(str(current_user["_id"]))

@router.get("")
def list_documents(
    type: Optional[str] = None,
    application_id: Optional[str] = None,
    company_id: Optional[str] = None,
    job_id: Optional[str] = None,
    search: Optional[str] = None,
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100),
    repo: DocumentRepository = Depends(get_repo),
    current_user: UserInDB = Depends(get_current_user)
):
    skip = (page - 1) * limit
    items, total = repo.list(
        user_id=str(current_user["_id"]),
        document_type=type,
        application_id=application_id,
        company_id=company_id,
        job_id=job_id,
        search=search,
        skip=skip,
        limit=limit
    )
    
    return {
        "data": items,
        "pagination": {
            "page": page,
            "limit": limit,
            "total": total,
            "pages": max(1, (total + limit - 1) // limit)
        }
    }

@router.post("", status_code=status.HTTP_201_CREATED)
async def upload_document(
    file: UploadFile = File(...),
    name: str = Form(...),
    document_type: str = Form("Other"),
    application_id: Optional[str] = Form(None),
    company_id: Optional[str] = Form(None),
    job_id: Optional[str] = Form(None),
    repo: DocumentRepository = Depends(get_repo),
    storage: StorageProvider = Depends(get_storage_provider),
    current_user: UserInDB = Depends(get_current_user)
):
    u_id = str(current_user["_id"])
    
    # Validate file type
    allowed_mimes = ["application/pdf", "application/vnd.openxmlformats-officedocument.wordprocessingml.document", "image/png", "image/jpeg", "text/plain"]
    if not file.content_type in allowed_mimes:
        raise HTTPException(status_code=400, detail="Unsupported file type.")
        
    # Validate file size (max 5MB)
    MAX_FILE_SIZE = 5 * 1024 * 1024
    if file.size and file.size > MAX_FILE_SIZE:
        raise HTTPException(status_code=413, detail="File too large. Maximum size is 5MB.")
        
    try:
        file_url = await storage.upload_file(u_id, file)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Storage error: {str(e)}")
        
    obj_in = DocumentCreate(
        user_id=current_user["_id"], 
        name=name,
        document_type=document_type,
        application_id=application_id,
        company_id=company_id,
        job_id=job_id,
        file_url=file_url,
        file_name=file.filename,
        file_size=file.size if hasattr(file, "size") else 0,
        mime_type=file.content_type
    )
    
    return repo.create(u_id, obj_in)

@router.get("/{document_id}")
def get_document(
    document_id: str,
    repo: DocumentRepository = Depends(get_repo),
    current_user: UserInDB = Depends(get_current_user)
):
    item = repo.get(document_id, str(current_user["_id"]))
    if not item:
        raise HTTPException(status_code=404, detail="Document not found")
    return item

@router.delete("/{document_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_document(
    document_id: str,
    repo: DocumentRepository = Depends(get_repo),
    storage: StorageProvider = Depends(get_storage_provider),
    current_user: UserInDB = Depends(get_current_user)
):
    item = repo.get(document_id, str(current_user["_id"]))
    if not item:
        raise HTTPException(status_code=404, detail="Document not found")
        
    if repo.delete(document_id, str(current_user["_id"])):
        storage.delete_file(item["file_url"])
    else:
        raise HTTPException(status_code=400, detail="Could not delete document")
    return None

@router.get("/{document_id}/download")
def download_document(
    document_id: str,
    repo: DocumentRepository = Depends(get_repo),
    storage: StorageProvider = Depends(get_storage_provider),
    current_user: UserInDB = Depends(get_current_user)
):
    item = repo.get(document_id, str(current_user["_id"]))
    if not item:
        raise HTTPException(status_code=404, detail="Document not found")
        
    try:
        file_path = storage.get_file_path(item["file_url"])
        if not os.path.exists(file_path):
            raise HTTPException(status_code=404, detail="Physical file not found on server")
            
        return FileResponse(
            path=file_path,
            filename=item["file_name"] or "download",
            media_type=item["mime_type"] or "application/octet-stream"
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
