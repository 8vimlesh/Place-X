from fastapi import APIRouter, Depends
from app.db.database import get_db
from pymongo.database import Database
from app.core.dependencies import get_current_user
from app.repositories.company_notes_repository import CompanyNotesRepository
from app.schemas.company_notes import CompanyNoteCreate

router = APIRouter()

def get_repo(db: Database = Depends(get_db)) -> CompanyNotesRepository:
    return CompanyNotesRepository(db)

@router.get("/{company_id}")
def get_company_note(
    company_id: str,
    repo: CompanyNotesRepository = Depends(get_repo),
    current_user: dict = Depends(get_current_user)
):
    return repo.get_note(str(current_user["_id"]), company_id)

@router.put("/{company_id}")
def update_company_note(
    company_id: str,
    note_in: CompanyNoteCreate,
    repo: CompanyNotesRepository = Depends(get_repo),
    current_user: dict = Depends(get_current_user)
):
    return repo.upsert_note(str(current_user["_id"]), company_id, note_in.content)
