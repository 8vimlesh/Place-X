import requests
import sys

BASE_URL = "http://localhost:8000/api/v1"

# 1. Login to get token
login_data = {
    "username": "testuser@example.com",
    "password": "testpassword"
}
try:
    print("Logging in...")
    r = requests.post(f"{BASE_URL}/auth/login", data=login_data)
    if r.status_code != 200:
        print("Login failed, attempting register...")
        r = requests.post(f"{BASE_URL}/auth/register", json={
            "email": "testuser@example.com",
            "password": "testpassword",
            "full_name": "Test User"
        })
        print(f"Register status: {r.status_code}")
        r = requests.post(f"{BASE_URL}/auth/login", data=login_data)
    
    r.raise_for_status()
    token = r.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}
    print("Login successful!")
except Exception as e:
    print(f"Auth failed: {e}")
    sys.exit(1)

# 2. Add Company
try:
    print("\nAdding Company: Deloitte...")
    r = requests.post(f"{BASE_URL}/companies", json={
        "name": "Deloitte",
        "company_type": "Other",
        "locations": ["New York"]
    }, headers=headers)
    
    if r.status_code in [201, 200]:
        company_id = r.json()["_id"]
        print(f"Company created/found with ID: {company_id}")
    else:
        print(f"Failed to add company: {r.status_code} {r.text}")
        sys.exit(1)
except Exception as e:
    print(f"Exception adding company: {e}")
    sys.exit(1)

# 3. Add Job
try:
    print("\nAdding Job: Business Analyst...")
    r = requests.post(f"{BASE_URL}/jobs", json={
        "company_id": company_id,
        "title": "Business Analyst",
        "job_type": "Full Time",
        "work_mode": "On-site"
    }, headers=headers)
    
    if r.status_code in [201, 200]:
        job_id = r.json()["_id"]
        print(f"Job created/found with ID: {job_id}")
    elif r.status_code == 409:
        print("Job already exists, fetching it...")
        # Get jobs for company
        r_jobs = requests.get(f"{BASE_URL}/jobs?company_id={company_id}", headers=headers)
        job_id = r_jobs.json()["data"][0]["_id"]
        print(f"Found existing Job ID: {job_id}")
    else:
        print(f"Failed to add job: {r.status_code} {r.text}")
        sys.exit(1)
except Exception as e:
    print(f"Exception adding job: {e}")
    sys.exit(1)

# 4. Add Application
try:
    print("\nAdding Application...")
    r = requests.post(f"{BASE_URL}/applications", json={
        "job_id": job_id,
        "status": "Applied",
        "source": "LinkedIn"
    }, headers=headers)
    
    if r.status_code in [201, 200]:
        app_id = r.json()["_id"]
        print(f"Application created with ID: {app_id}")
    else:
        print(f"Failed to add application: {r.status_code} {r.text}")
        sys.exit(1)
except Exception as e:
    print(f"Exception adding application: {e}")
    sys.exit(1)

# 5. Add Task
try:
    print("\nAdding Task...")
    r = requests.post(f"{BASE_URL}/preparation/tasks", json={
        "title": "Prepare SQL interview questions",
        "application_id": app_id,
        "priority": "High"
    }, headers=headers)
    
    if r.status_code in [201, 200]:
        task_id = r.json()["_id"]
        print(f"Task created with ID: {task_id}")
    else:
        print(f"Failed to add task: {r.status_code} {r.text}")
except Exception as e:
    print(f"Exception adding task: {e}")

# 6. Add Interview
try:
    print("\nAdding Interview...")
    r = requests.post(f"{BASE_URL}/interviews", json={
        "application_id": app_id,
        "round_name": "Technical",
        "interview_type": "Technical",
        "interview_date": "2026-08-20T11:00:00Z"
    }, headers=headers)
    
    if r.status_code in [201, 200]:
        interview_id = r.json()["_id"]
        print(f"Interview created with ID: {interview_id}")
    else:
        print(f"Failed to add interview: {r.status_code} {r.text}")
except Exception as e:
    print(f"Exception adding interview: {e}")

# 7. Update Application Status
try:
    print("\nUpdating Application Status to Interview...")
    r = requests.put(f"{BASE_URL}/applications/{app_id}/status", json={
        "status": "Interview",
        "note": "Scheduled technical round"
    }, headers=headers)
    
    if r.status_code in [200]:
        print(f"Application status updated!")
    else:
        print(f"Failed to update application status: {r.status_code} {r.text}")
except Exception as e:
    print(f"Exception updating application status: {e}")

# 8. Check Dashboard
try:
    print("\nChecking Dashboard...")
    r = requests.get(f"{BASE_URL}/dashboard", headers=headers)
    if r.status_code == 200:
        data = r.json()
        print(f"Dashboard Stats: Applications={data.get('metrics', {}).get('total_applications')}")
    else:
        print(f"Failed to get dashboard: {r.status_code} {r.text}")
except Exception as e:
    print(f"Exception checking dashboard: {e}")

print("\n--- TEST COMPLETED ---")
