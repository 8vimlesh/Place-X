import os
import sys
from pymongo import MongoClient, ASCENDING, DESCENDING
from dotenv import load_dotenv

def setup_indexes():
    # Load environment variables from .env
    load_dotenv()
    
    # In production, MONGODB_URI should be set
    mongodb_uri = os.getenv("MONGODB_URI")
    if not mongodb_uri:
        print("ERROR: MONGODB_URI environment variable is missing.")
        sys.exit(1)
        
    db_name = os.getenv("MONGODB_DATABASE", "place_x")
    
    print(f"Connecting to MongoDB Atlas...")
    client = MongoClient(mongodb_uri)
    db = client[db_name]
    
    print(f"Connected to database '{db_name}'. Ensuring indexes...")

    # 1. Users Collection
    db.users.create_index([("email", ASCENDING)], unique=True)
    print(" - users: 'email' (unique)")
    
    # 2. Companies Collection
    db.companies.create_index([("name", ASCENDING)])
    print(" - companies: 'name'")
    
    # 3. Jobs Collection
    db.jobs.create_index([("company_id", ASCENDING)])
    db.jobs.create_index([("status", ASCENDING)])
    db.jobs.create_index([("created_at", DESCENDING)])
    print(" - jobs: 'company_id', 'status', 'created_at'")
    
    # 4. Applications Collection
    db.applications.create_index([("user_id", ASCENDING)])
    db.applications.create_index([("job_id", ASCENDING)])
    db.applications.create_index([("status", ASCENDING)])
    db.applications.create_index([("user_id", ASCENDING), ("job_id", ASCENDING)], unique=True)
    print(" - applications: 'user_id', 'job_id', 'status', 'user_id+job_id' (unique)")
    
    # 5. Resumes Collection
    db.resumes.create_index([("user_id", ASCENDING)])
    db.resumes.create_index([("is_default", ASCENDING)])
    print(" - resumes: 'user_id', 'is_default'")
    
    # 6. Documents Collection
    db.documents.create_index([("user_id", ASCENDING)])
    db.documents.create_index([("document_type", ASCENDING)])
    db.documents.create_index([("application_id", ASCENDING)])
    print(" - documents: 'user_id', 'document_type', 'application_id'")
    
    # 7. Assessments Collection
    db.assessments.create_index([("user_id", ASCENDING)])
    db.assessments.create_index([("job_id", ASCENDING)])
    db.assessments.create_index([("status", ASCENDING)])
    print(" - assessments: 'user_id', 'job_id', 'status'")
    
    # 8. Interviews Collection
    db.interviews.create_index([("user_id", ASCENDING)])
    db.interviews.create_index([("application_id", ASCENDING)])
    db.interviews.create_index([("start_time", ASCENDING)])
    print(" - interviews: 'user_id', 'application_id', 'start_time'")
    
    # 9. Company Notes Collection
    db.company_notes.create_index([("user_id", ASCENDING)])
    db.company_notes.create_index([("company_id", ASCENDING)])
    db.company_notes.create_index([("user_id", ASCENDING), ("company_id", ASCENDING)], unique=True)
    print(" - company_notes: 'user_id', 'company_id', 'user_id+company_id' (unique)")
    
    # 10. AI Usage Collection
    db.ai_usage.create_index([("user_id", ASCENDING), ("operation", ASCENDING), ("date", ASCENDING)], unique=True)
    print(" - ai_usage: 'user_id+operation+date' (unique)")

    print("\nAll database indexes verified and established successfully!")
    
if __name__ == "__main__":
    setup_indexes()
