from pymongo.database import Database
from bson import ObjectId
from datetime import datetime, timezone

class CompanyNotesRepository:
    def __init__(self, db: Database):
        self.collection = db.company_notes

    def get_note(self, user_id: str, company_id: str) -> dict:
        try:
            u_id = ObjectId(user_id)
            c_id = ObjectId(company_id)
        except:
            return {"content": ""}

        note = self.collection.find_one({"user_id": u_id, "company_id": c_id})
        if not note:
            return {"content": ""}
            
        note["id"] = str(note.pop("_id"))
        note["user_id"] = str(note["user_id"])
        note["company_id"] = str(note["company_id"])
        return note

    def upsert_note(self, user_id: str, company_id: str, content: str) -> dict:
        try:
            u_id = ObjectId(user_id)
            c_id = ObjectId(company_id)
        except:
            return {}

        now = datetime.now(timezone.utc)
        result = self.collection.find_one_and_update(
            {"user_id": u_id, "company_id": c_id},
            {"$set": {"content": content, "updated_at": now}, "$setOnInsert": {"created_at": now}},
            upsert=True,
            return_document=True
        )
        
        if result:
            result["id"] = str(result.pop("_id"))
            result["user_id"] = str(result["user_id"])
            result["company_id"] = str(result["company_id"])
            
        return result
