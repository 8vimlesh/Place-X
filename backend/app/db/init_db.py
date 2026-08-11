import logging
import sys
import os

sys.path.append(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
from pymongo import ASCENDING, DESCENDING
from app.db.database import db_manager, connect_to_mongo, close_mongo_connection

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

def create_indexes():
    db = db_manager.db
    
    logger.info("Creating indexes for users...")
    db.users.create_index([("email", ASCENDING)], unique=True)
    
    logger.info("Creating indexes for companies...")
    db.companies.create_index([("name", ASCENDING)])
    
    logger.info("Creating indexes for jobs...")
    db.jobs.create_index([("company_id", ASCENDING)])
    db.jobs.create_index([("application_deadline", ASCENDING)])
    db.jobs.create_index([("job_type", ASCENDING)])
    db.jobs.create_index([("work_mode", ASCENDING)])
    
    logger.info("Creating indexes for applications...")
    db.applications.create_index([("user_id", ASCENDING)])
    db.applications.create_index([("job_id", ASCENDING)])
    db.applications.create_index([("company_id", ASCENDING)])
    db.applications.create_index([("status", ASCENDING)])
    db.applications.create_index([("applied_date", DESCENDING)])
    db.applications.create_index([("follow_up_at", ASCENDING)])
    # Compound unique index to prevent duplicate applications
    db.applications.create_index([("user_id", ASCENDING), ("job_id", ASCENDING)], unique=True)
    
    logger.info("Creating indexes for application_status_history...")
    db.application_status_history.create_index([("application_id", ASCENDING)])
    db.application_status_history.create_index([("changed_at", DESCENDING)])
    
    logger.info("Creating indexes for assessments...")
    db.assessments.create_index([("user_id", ASCENDING)])
    db.assessments.create_index([("application_id", ASCENDING)])
    db.assessments.create_index([("deadline", ASCENDING)])
    
    logger.info("Creating indexes for interviews...")
    db.interviews.create_index([("user_id", ASCENDING)])
    db.interviews.create_index([("application_id", ASCENDING)])
    db.interviews.create_index([("scheduled_at", ASCENDING)])
    
    logger.info("Creating indexes for preparation_tasks...")
    db.preparation_tasks.create_index([("user_id", ASCENDING)])
    db.preparation_tasks.create_index([("deadline", ASCENDING)])
    db.preparation_tasks.create_index([("status", ASCENDING)])
    
    logger.info("Creating indexes for notifications...")
    db.notifications.create_index([("user_id", ASCENDING)])
    db.notifications.create_index([("is_read", ASCENDING)])

    logger.info("Creating indexes for skills...")
    db.skills.create_index([("name", ASCENDING)], unique=True)
    
    logger.info("Index creation complete!")

if __name__ == "__main__":
    connect_to_mongo()
    try:
        create_indexes()
    finally:
        close_mongo_connection()
