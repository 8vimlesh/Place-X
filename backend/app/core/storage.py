import os
import uuid
from typing import BinaryIO
from fastapi import UploadFile
from app.core.config import settings
from pathlib import Path

class StorageProvider:
    async def upload_file(self, user_id: str, file: UploadFile) -> str:
        raise NotImplementedError

    def get_file_path(self, file_url: str) -> str:
        raise NotImplementedError
        
    def delete_file(self, file_url: str) -> bool:
        raise NotImplementedError

class LocalStorageProvider(StorageProvider):
    def __init__(self):
        # Base upload directory inside the backend
        self.base_dir = Path(os.getcwd()) / "uploads"
        self.base_dir.mkdir(parents=True, exist_ok=True)

    async def upload_file(self, user_id: str, file: UploadFile) -> str:
        # Create user specific directory
        user_dir = self.base_dir / "users" / str(user_id) / "documents"
        user_dir.mkdir(parents=True, exist_ok=True)
        
        # Generate safe unique filename
        ext = ""
        if file.filename and "." in file.filename:
            ext = f".{file.filename.split('.')[-1]}"
            
        safe_name = f"{uuid.uuid4().hex}{ext}"
        file_path = user_dir / safe_name
        
        content = await file.read()
        with open(file_path, "wb") as f:
            f.write(content)
            
        # Return a URI-like string that can be used to reference the file in the DB
        # For local storage, it will just be the relative path from the uploads dir
        return f"local://users/{user_id}/documents/{safe_name}"

    def get_file_path(self, file_url: str) -> str:
        if not file_url.startswith("local://"):
            raise ValueError("Invalid file URL for Local Storage")
            
        rel_path = file_url.replace("local://", "")
        return str(self.base_dir / rel_path)

    def delete_file(self, file_url: str) -> bool:
        try:
            path = self.get_file_path(file_url)
            if os.path.exists(path):
                os.remove(path)
                return True
            return False
        except Exception:
            return False

# Factory to get the active storage provider
def get_storage_provider() -> StorageProvider:
    # Later this can read settings.STORAGE_PROVIDER to switch to S3/Cloudinary
    return LocalStorageProvider()
