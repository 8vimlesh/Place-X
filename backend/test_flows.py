import requests
import json
from pymongo import MongoClient

BASE_URL = "http://localhost:8000/api/v1/auth"
URI = "mongodb+srv://admin_user:JLv8sXmgTQ4vKvjf@cluster0.rkgdtok.mongodb.net/placex_test"

test_user = {
    "email": "testuser_authfix2@example.com",
    "password": "SecurePassword123",
    "name": "Test Auth Fix User",
    "role": "student"
}

print("1. Testing Registration...")
try:
    reg_res = requests.post(f"{BASE_URL}/register", json=test_user)
    if reg_res.status_code == 201:
        print("Registration: PASS")
    else:
        print(f"Registration: FAIL - {reg_res.text}")
except Exception as e:
    print(f"Registration: FAIL - {e}")

print("2. Verifying User Persistence...")
try:
    client = MongoClient(URI)
    db = client.placex_test
    user = db.users.find_one({"email": test_user["email"]})
    if user:
        print("User persistence: PASS")
        if user.get("hashed_password") and user.get("hashed_password") != test_user["password"]:
            print("Password hashing: PASS")
        else:
            print("Password hashing: FAIL")
    else:
        print("User persistence: FAIL")
except Exception as e:
    print(f"User persistence: FAIL - {e}")

print("3. Testing Login...")
try:
    login_data = {
        "username": test_user["email"],
        "password": test_user["password"]
    }
    log_res = requests.post(f"{BASE_URL}/login", data=login_data)
    if log_res.status_code == 200 and "access_token" in log_res.json():
        print("Login: PASS")
    else:
        print(f"Login: FAIL - {log_res.text}")
except Exception as e:
    print(f"Login: FAIL - {e}")
