from fastapi import APIRouter, Depends, HTTPException, Query, status, UploadFile, File, Form
from typing import Optional
from app.schemas.resume import ResumeCreate
from app.repositories.resume_repository import ResumeRepository
from app.core.dependencies import get_current_user
from app.schemas.user import UserInDB
from app.db.database import get_db
from app.core.storage import get_storage_provider, StorageProvider
from pymongo.database import Database

router = APIRouter()

def get_repo(db: Database = Depends(get_db)) -> ResumeRepository:
    return ResumeRepository(db)

@router.get("")
def list_resumes(
    repo: ResumeRepository = Depends(get_repo),
    current_user: UserInDB = Depends(get_current_user)
):
    # Only return non-archived by default, or all
    resumes = repo.list(str(current_user["_id"]))
    
    # Add usage count for each resume to support Dashboard UI
    for r in resumes:
        r["usage_count"] = repo.applications.count_documents({
            "resume_id": r["_id"],
            "user_id": current_user["_id"]
        })
        
    return resumes

@router.post("", status_code=status.HTTP_201_CREATED)
async def upload_resume(
    file: UploadFile = File(...),
    name: str = Form(...),
    repo: ResumeRepository = Depends(get_repo),
    storage: StorageProvider = Depends(get_storage_provider),
    current_user: UserInDB = Depends(get_current_user)
):
    # Validate file type
    allowed_mimes = ["application/pdf", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"]
    if not file.filename.endswith((".pdf", ".docx")) or file.content_type not in allowed_mimes:
        raise HTTPException(status_code=400, detail="Only PDF and DOCX files are allowed for resumes")
        
    # Validate file size (max 5MB)
    MAX_FILE_SIZE = 5 * 1024 * 1024
    if file.size and file.size > MAX_FILE_SIZE:
        raise HTTPException(status_code=413, detail="File too large. Maximum size is 5MB.")
        
    u_id = str(current_user["_id"])
    
    # Upload to storage
    try:
        file_url = await storage.upload_file(u_id, file)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Storage error: {str(e)}")
        
    # Create record
    obj_in = ResumeCreate(
        user_id=current_user["_id"],  # will be overwritten with string inside repo
        name=name,
        file_url=file_url,
        file_name=file.filename,
        file_size=file.size if hasattr(file, "size") else 0,
        mime_type=file.content_type
    )
    
    return repo.create(u_id, obj_in)

@router.post("/structured", status_code=status.HTTP_201_CREATED)
def create_structured_resume(
    resume_data: ResumeCreate,
    repo: ResumeRepository = Depends(get_repo),
    current_user: UserInDB = Depends(get_current_user)
):
    u_id = str(current_user["_id"])
    return repo.create(u_id, resume_data)

@router.put("/{resume_id}")
def update_structured_resume(
    resume_id: str,
    resume_data: ResumeCreate,
    repo: ResumeRepository = Depends(get_repo),
    current_user: UserInDB = Depends(get_current_user)
):
    """
    Since we don't silently overwrite, this effectively saves as a new version 
    by creating a new resume with the same name.
    """
    u_id = str(current_user["_id"])
    
    # Optionally, we can set parent_id if the user is explicitly deriving from an old one
    # If the user just edited v1 to save v2, repo.create will auto-bump version.
    return repo.create(u_id, resume_data)

@router.get("/{resume_id}")
def get_resume(
    resume_id: str,
    repo: ResumeRepository = Depends(get_repo),
    current_user: UserInDB = Depends(get_current_user)
):
    item = repo.get(resume_id, str(current_user["_id"]))
    if not item:
        raise HTTPException(status_code=404, detail="Resume not found")
    return item

@router.delete("/{resume_id}")
def delete_resume(
    resume_id: str,
    repo: ResumeRepository = Depends(get_repo),
    storage: StorageProvider = Depends(get_storage_provider),
    current_user: UserInDB = Depends(get_current_user)
):
    # Get the resume to know file_url if we need to delete physical file
    item = repo.get(resume_id, str(current_user["_id"]))
    if not item:
        raise HTTPException(status_code=404, detail="Resume not found")
        
    result = repo.delete(resume_id, str(current_user["_id"]))
    
    if result["action"] == "deleted":
        # Physically delete the file if it was actually deleted from DB
        storage.delete_file(item["file_url"])
        return result
    elif result["action"] == "archived":
        return result
    else:
        raise HTTPException(status_code=400, detail=result["message"])

@router.patch("/{resume_id}/default")
def set_default_resume(
    resume_id: str,
    repo: ResumeRepository = Depends(get_repo),
    current_user: UserInDB = Depends(get_current_user)
):
    if not repo.update_default(resume_id, str(current_user["_id"])):
        raise HTTPException(status_code=400, detail="Could not set default. Resume might be archived or missing.")
    return {"success": True}

@router.get("/{resume_id}/usage")
def get_resume_usage(
    resume_id: str,
    repo: ResumeRepository = Depends(get_repo),
    current_user: UserInDB = Depends(get_current_user)
):
    return repo.get_usage(resume_id, str(current_user["_id"]))

@router.get("/{resume_id}/history")
def get_resume_history(
    resume_id: str,
    repo: ResumeRepository = Depends(get_repo),
    current_user: UserInDB = Depends(get_current_user)
):
    item = repo.get(resume_id, str(current_user["_id"]))
    if not item:
        raise HTTPException(status_code=404, detail="Resume not found")
        
    return repo.get_history(item.get("name", ""), str(current_user["_id"]))
