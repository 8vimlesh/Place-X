from pymongo import MongoClient
from pymongo.database import Database
from app.core.config import settings
import logging

logger = logging.getLogger(__name__)

class DatabaseManager:
    client: MongoClient = None
    db: Database = None

db_manager = DatabaseManager()

def connect_to_mongo():
    logger.info("Connecting to MongoDB...")
    db_manager.client = MongoClient(settings.MONGODB_URI)
    db_manager.db = db_manager.client[settings.MONGODB_DATABASE]
    logger.info("Connected to MongoDB.")

def close_mongo_connection():
    if db_manager.client:
        logger.info("Closing MongoDB connection...")
        db_manager.client.close()
        logger.info("MongoDB connection closed.")

def get_db() -> Database:
    """
    Dependency to get the MongoDB database instance.
    """
    return db_manager.db
