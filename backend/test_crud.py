import requests

BASE_URL = "http://localhost:8000/api/v1"
user_creds = {"username": "testuser_authfix2@example.com", "password": "SecurePassword123"}
headers = {}

def login():
    global headers
    res = requests.post(f"{BASE_URL}/auth/login", data=user_creds)
    if res.status_code == 200:
        token = res.json()["access_token"]
        headers = {"Authorization": f"Bearer {token}"}
        print("Login successful")
    else:
        print(f"Login failed: {res.text}")
        
def test_add_company():
    payload = {
        "name": "Test Company",
        "website": "https://example.com",
        "industry": "Tech",
        "size": "100-500",
        "location": "Remote",
        "description": "A test company"
    }
    res = requests.post(f"{BASE_URL}/companies/", json=payload, headers=headers)
    print(f"POST /companies: {res.status_code} - {res.text}")
    if res.status_code == 201:
        data = res.json()
        return data.get("id") or data.get("_id")
    return None

def test_add_application(company_id):
    payload = {
        "job_id": "64b0f0234a9b9a1234567891",
        "company_id": company_id or "64b0f0234a9b9a1234567890", # Dummy ID if None
        "status": "applied",
        "applied_date": "2023-01-01T00:00:00Z",
        "location": "Remote",
        "type": "full-time",
        "url": "https://example.com/job"
    }
    res = requests.post(f"{BASE_URL}/applications/", json=payload, headers=headers)
    print(f"POST /applications: {res.status_code} - {res.text}")
    if res.status_code == 201:
        data = res.json()
        return data.get("id") or data.get("_id")
    return None

def test_add_prep_task():
    payload = {
        "title": "Study Python",
        "description": "Review FastAPI docs",
        "status": "pending",
        "priority": "high",
        "due_date": "2023-12-31T23:59:59Z"
    }
    res = requests.post(f"{BASE_URL}/preparation/", json=payload, headers=headers)
    print(f"POST /preparation: {res.status_code} - {res.text}")

def test_add_interview(application_id):
    payload = {
        "application_id": application_id or "64b0f0234a9b9a1234567890",
        "round_number": 1,
        "round_name": "Technical",
        "interview_type": "video",
        "scheduled_at": "2023-12-01T10:00:00Z",
        "notes": "Bring resume"
    }
    res = requests.post(f"{BASE_URL}/interviews/", json=payload, headers=headers)
    print(f"POST /interviews: {res.status_code} - {res.text}")

if __name__ == "__main__":
    login()
    if headers:
        cid = test_add_company()
        aid = test_add_application(cid)
        test_add_prep_task()
        test_add_interview(aid)
