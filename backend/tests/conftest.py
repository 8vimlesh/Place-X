import pytest
from fastapi.testclient import TestClient
from app.main import app
from app.db.database import db_manager, connect_to_mongo, close_mongo_connection
from app.core.config import settings

# Use a separate test database
settings.MONGODB_DATABASE = "place_x_test"

import mongomock

@pytest.fixture(scope="session", autouse=True)
def setup_db():
    # Patch the real db_manager with mongomock
    mock_client = mongomock.MongoClient()
    db_manager.client = mock_client
    db_manager.db = mock_client[settings.MONGODB_DATABASE]
    
    import unittest.mock
    
    patcher_connect = unittest.mock.patch('app.main.connect_to_mongo', lambda: None)
    patcher_close = unittest.mock.patch('app.main.close_mongo_connection', lambda: None)
    patcher_connect.start()
    patcher_close.start()
    
    db = db_manager.db
    # Clear test db collections before starting
    for collection in ["users", "companies", "jobs", "applications", "application_status_history"]:
        db[collection].delete_many({})
    yield
    # Cleanup after session
    for collection in ["users", "companies", "jobs", "applications", "application_status_history"]:
        db[collection].delete_many({})
    
    patcher_connect.stop()
    patcher_close.stop()

@pytest.fixture(scope="module")
def client():
    with TestClient(app) as c:
        yield c
