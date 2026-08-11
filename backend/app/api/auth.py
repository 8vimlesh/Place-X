from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from app.schemas.user import UserCreate, UserResponse, UserInDB
from app.services.auth_service import AuthService
from app.repositories.user_repository import UserRepository
from app.core.dependencies import get_current_user, limiter
from app.db.database import get_db
from pymongo.database import Database
from fastapi import Request

router = APIRouter()

def get_auth_service(db: Database = Depends(get_db)) -> AuthService:
    return AuthService(UserRepository(db))

@router.post("/register", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
@limiter.limit("5/minute")
def register(request: Request, user_in: UserCreate, auth_service: AuthService = Depends(get_auth_service)):
    return auth_service.register(user_in)

@router.post("/login")
@limiter.limit("5/minute")
def login(request: Request, form_data: OAuth2PasswordRequestForm = Depends(), auth_service: AuthService = Depends(get_auth_service)):
    return auth_service.authenticate(form_data.username, form_data.password)

@router.get("/me", response_model=UserResponse)
def get_current_user_profile(current_user: UserInDB = Depends(get_current_user)):
    return current_user

@router.post("/logout")
def logout():
    # As required, stateless JWT cannot be simply invalidated by an endpoint, but the endpoint exists semantically
    return {"message": "Successfully logged out. Please remove token on client side."}
