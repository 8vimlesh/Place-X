import pytest

def test_register_user(client):
    response = client.post("/api/v1/auth/register", json={
        "name": "Test User A",
        "email": "userA@example.com",
        "password": "securepassword",
        "college": "Test College",
        "branch": "CSE",
        "graduation_year": 2027
    })
    assert response.status_code == 201
    assert response.json()["email"] == "usera@example.com"
    assert "password" not in response.json()
    assert "password_hash" not in response.json()

def test_register_duplicate_user(client):
    response = client.post("/api/v1/auth/register", json={
        "name": "Test User A Duplicate",
        "email": "userA@example.com",
        "password": "securepassword2"
    })
    assert response.status_code == 400

def test_login_and_get_me(client):
    response = client.post("/api/v1/auth/login", data={
        "username": "userA@example.com",
        "password": "securepassword"
    })
    assert response.status_code == 200
    token = response.json()["access_token"]
    
    # Get me
    me_resp = client.get("/api/v1/auth/me", headers={"Authorization": f"Bearer {token}"})
    assert me_resp.status_code == 200
    assert me_resp.json()["email"] == "usera@example.com"
    
def test_login_wrong_password(client):
    response = client.post("/api/v1/auth/login", data={
        "username": "userA@example.com",
        "password": "wrongpassword"
    })
    assert response.status_code == 401

@pytest.fixture(scope="module")
def auth_headers(client):
    # Register and login User B
    client.post("/api/v1/auth/register", json={
        "name": "Test User B",
        "email": "userB@example.com",
        "password": "securepassword"
    })
    resp = client.post("/api/v1/auth/login", data={
        "username": "userB@example.com",
        "password": "securepassword"
    })
    return {"Authorization": f"Bearer {resp.json()['access_token']}"}

def test_create_company(client, auth_headers):
    response = client.post("/api/v1/companies", json={
        "name": "Test Company",
        "industry": "IT"
    }, headers=auth_headers)
    assert response.status_code == 201
    return response.json()["_id"]

@pytest.fixture(scope="module")
def company_id(client, auth_headers):
    response = client.post("/api/v1/companies", json={
        "name": "Mock Company",
    }, headers=auth_headers)
    return response.json()["_id"]

def test_create_job(client, auth_headers, company_id):
    response = client.post("/api/v1/jobs", json={
        "company_id": company_id,
        "title": "Software Engineer",
        "job_type": "Full Time",
        "work_mode": "Hybrid"
    }, headers=auth_headers)
    assert response.status_code == 201
    assert response.json()["title"] == "Software Engineer"

@pytest.fixture(scope="module")
def job_id(client, auth_headers, company_id):
    response = client.post("/api/v1/jobs", json={
        "company_id": company_id,
        "title": "Data Engineer"
    }, headers=auth_headers)
    return response.json()["_id"]

def test_create_invalid_company_job(client, auth_headers):
    response = client.post("/api/v1/jobs", json={
        "company_id": "507f1f77bcf86cd799439011", # Non-existent ObjectId
        "title": "Invalid Job"
    }, headers=auth_headers)
    assert response.status_code == 400

def test_application_ownership_isolation(client, auth_headers, job_id):
    # User B (auth_headers) applies for a job
    app_resp = client.post("/api/v1/applications", json={
        "job_id": job_id,
        "status": "Applied"
    }, headers=auth_headers)
    assert app_resp.status_code == 201
    app_id = app_resp.json()["_id"]
    
    # User A tries to get User B's application
    resp_a = client.post("/api/v1/auth/login", data={
        "username": "userA@example.com",
        "password": "securepassword"
    })
    token_a = resp_a.json()["access_token"]
    headers_a = {"Authorization": f"Bearer {token_a}"}
    
    get_resp = client.get(f"/api/v1/applications/{app_id}", headers=headers_a)
    assert get_resp.status_code == 404 # Isolated
    
    # User B tries to get their own application
    get_resp_b = client.get(f"/api/v1/applications/{app_id}", headers=auth_headers)
    assert get_resp_b.status_code == 200 # Allowed
