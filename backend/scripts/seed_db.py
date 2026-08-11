import logging
import sys
import os
from datetime import datetime, timedelta, timezone

# Add the parent directory to sys.path so we can import 'app'
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from passlib.context import CryptContext
from app.db.database import db_manager, connect_to_mongo, close_mongo_connection

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

def get_password_hash(password: str) -> str:
    return pwd_context.hash(password)

def seed_database():
    db = db_manager.db
    
    # 1. Clear existing data for clean seed
    logger.info("Clearing existing collections...")
    for collection in ["users", "companies", "jobs", "skills", "applications", "application_status_history", "assessments", "interviews", "preparation_tasks", "documents", "resumes", "application_notes", "notifications"]:
        db[collection].delete_many({})

    # 2. Insert Skills (15 skills)
    logger.info("Seeding Skills...")
    skills_data = [
        {"name": "Python", "category": "Programming"},
        {"name": "JavaScript", "category": "Programming"},
        {"name": "Java", "category": "Programming"},
        {"name": "C++", "category": "Programming"},
        {"name": "SQL", "category": "Database"},
        {"name": "MongoDB", "category": "Database"},
        {"name": "React", "category": "Web"},
        {"name": "FastAPI", "category": "Web"},
        {"name": "Machine Learning", "category": "AI/ML"},
        {"name": "Data Analysis", "category": "Data"},
        {"name": "AWS", "category": "Cloud"},
        {"name": "Docker", "category": "Cloud"},
        {"name": "Communication", "category": "Soft Skill"},
        {"name": "Problem Solving", "category": "Soft Skill"},
        {"name": "System Design", "category": "Programming"}
    ]
    for s in skills_data:
        s["created_at"] = datetime.now(timezone.utc)
    
    result = db.skills.insert_many(skills_data)
    skill_ids = result.inserted_ids
    skill_map = {skills_data[i]["name"]: skill_ids[i] for i in range(len(skills_data))}

    # 3. Insert User (1 student)
    logger.info("Seeding User...")
    user_data = {
        "name": "Jane Student",
        "email": "jane@example.com",
        "password_hash": get_password_hash("securepassword123"),
        "phone": "+1234567890",
        "college": "Engineering Institute",
        "branch": "Computer Science",
        "graduation_year": 2027,
        "cgpa": 8.5,
        "profile_image": "",
        "bio": "Enthusiastic software engineering student looking for backend roles.",
        "skills": [
            {"skill_id": str(skill_map["Python"]), "proficiency": "Advanced", "years_of_experience": 2},
            {"skill_id": str(skill_map["SQL"]), "proficiency": "Intermediate", "years_of_experience": 1},
        ],
        "created_at": datetime.now(timezone.utc),
        "updated_at": datetime.now(timezone.utc)
    }
    user_id = db.users.insert_one(user_data).inserted_id

    # 4. Insert Companies (5 companies)
    logger.info("Seeding Companies...")
    companies_data = [
        {"name": "TechFlow Systems", "industry": "Software", "company_type": "Product", "locations": ["Bangalore", "Pune"]},
        {"name": "GlobalConsult Inc", "industry": "Consulting", "company_type": "Consulting", "locations": ["Mumbai", "Delhi"]},
        {"name": "FinEdge Analytics", "industry": "Finance", "company_type": "MNC", "locations": ["Hyderabad", "Remote"]},
        {"name": "HealthAI", "industry": "Healthcare", "company_type": "Startup", "locations": ["Bangalore"]},
        {"name": "CloudWorks", "industry": "Cloud Infrastructure", "company_type": "Product", "locations": ["Chennai", "Pune"]}
    ]
    for c in companies_data:
        c.update({"created_at": datetime.now(timezone.utc), "updated_at": datetime.now(timezone.utc)})
    
    company_ids = db.companies.insert_many(companies_data).inserted_ids
    comp_map = {companies_data[i]["name"]: company_ids[i] for i in range(len(companies_data))}

    # 5. Insert Jobs (8 jobs)
    logger.info("Seeding Jobs...")
    jobs_data = [
        {"company_id": str(comp_map["TechFlow Systems"]), "title": "Software Engineer Intern", "job_type": "Internship + PPO", "work_mode": "Hybrid"},
        {"company_id": str(comp_map["TechFlow Systems"]), "title": "Backend Developer", "job_type": "Full Time", "work_mode": "Hybrid"},
        {"company_id": str(comp_map["GlobalConsult Inc"]), "title": "Business Analyst", "job_type": "Full Time", "work_mode": "On-site"},
        {"company_id": str(comp_map["GlobalConsult Inc"]), "title": "Data Science Intern", "job_type": "Internship", "work_mode": "Remote"},
        {"company_id": str(comp_map["FinEdge Analytics"]), "title": "Quantitative Analyst", "job_type": "Full Time", "work_mode": "Hybrid"},
        {"company_id": str(comp_map["HealthAI"]), "title": "ML Engineer Intern", "job_type": "Internship", "work_mode": "On-site"},
        {"company_id": str(comp_map["CloudWorks"]), "title": "DevOps Engineer", "job_type": "Full Time", "work_mode": "Hybrid"},
        {"company_id": str(comp_map["CloudWorks"]), "title": "Frontend Developer", "job_type": "Full Time", "work_mode": "Remote"}
    ]
    for j in jobs_data:
        j.update({
            "created_at": datetime.now(timezone.utc),
            "updated_at": datetime.now(timezone.utc),
            "skills": []
        })
    job_ids = db.jobs.insert_many(jobs_data).inserted_ids

    # 6. Insert Applications (8 applications)
    logger.info("Seeding Applications...")
    statuses = ["Applied", "Assessment", "Shortlisted", "Interview", "Selected", "Rejected", "On Hold", "Withdrawn"]
    
    apps_data = []
    for i in range(8):
        apps_data.append({
            "user_id": str(user_id),
            "job_id": str(job_ids[i]),
            "company_id": str(jobs_data[i]["company_id"]),
            "applied_date": datetime.now(timezone.utc) - timedelta(days=10-i),
            "status": statuses[i],
            "source": "College",
            "referral": {"name": "", "contact": ""},
            "notes": "Seeded application for testing.",
            "created_at": datetime.now(timezone.utc),
            "updated_at": datetime.now(timezone.utc)
        })
    app_ids = db.applications.insert_many(apps_data).inserted_ids

    # 7. Insert Status Histories, Assessments, and Interviews
    for i, app_id in enumerate(app_ids):
        # Create history
        db.application_status_history.insert_one({
            "application_id": str(app_id),
            "user_id": str(user_id),
            "old_status": "Interested",
            "new_status": apps_data[i]["status"],
            "note": "Status updated by seed script.",
            "changed_at": datetime.now(timezone.utc)
        })

    # Add 3 Assessments
    db.assessments.insert_many([
        {
            "application_id": str(app_ids[1]), "user_id": str(user_id), "title": "Online Aptitude Test", "assessment_type": "Aptitude",
            "status": "Completed", "result": "Passed", "created_at": datetime.now(timezone.utc), "updated_at": datetime.now(timezone.utc)
        },
        {
            "application_id": str(app_ids[2]), "user_id": str(user_id), "title": "Coding Challenge", "assessment_type": "Coding",
            "status": "Upcoming", "deadline": datetime.now(timezone.utc) + timedelta(days=2), "result": "Pending", "created_at": datetime.now(timezone.utc), "updated_at": datetime.now(timezone.utc)
        },
        {
            "application_id": str(app_ids[3]), "user_id": str(user_id), "title": "Take-home Assignment", "assessment_type": "Assignment",
            "status": "Completed", "result": "Passed", "created_at": datetime.now(timezone.utc), "updated_at": datetime.now(timezone.utc)
        }
    ])

    # Add 3 Interviews
    db.interviews.insert_many([
        {
            "application_id": str(app_ids[3]), "user_id": str(user_id), "round_number": 1, "round_name": "Technical Round", "interview_type": "Technical",
            "scheduled_at": datetime.now(timezone.utc) + timedelta(days=1), "status": "Scheduled", "result": "Pending", "created_at": datetime.now(timezone.utc), "updated_at": datetime.now(timezone.utc)
        },
        {
            "application_id": str(app_ids[4]), "user_id": str(user_id), "round_number": 1, "round_name": "HR Round", "interview_type": "HR",
            "scheduled_at": datetime.now(timezone.utc) - timedelta(days=2), "status": "Completed", "result": "Passed", "created_at": datetime.now(timezone.utc), "updated_at": datetime.now(timezone.utc)
        },
        {
            "application_id": str(app_ids[5]), "user_id": str(user_id), "round_number": 2, "round_name": "Managerial Round", "interview_type": "Managerial",
            "scheduled_at": datetime.now(timezone.utc) - timedelta(days=4), "status": "Completed", "result": "Failed", "created_at": datetime.now(timezone.utc), "updated_at": datetime.now(timezone.utc)
        }
    ])

    logger.info("Database seeded successfully!")

if __name__ == "__main__":
    connect_to_mongo()
    try:
        seed_database()
    finally:
        close_mongo_connection()
