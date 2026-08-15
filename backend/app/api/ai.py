from fastapi import APIRouter, Depends, HTTPException
from pymongo.database import Database
from app.db.database import get_db
from app.core.dependencies import get_current_user, limiter
from app.schemas.user import UserInDB
from bson import ObjectId
from datetime import datetime
from pydantic import BaseModel
import traceback
from fastapi import Request

from app.services.ai.ai_service import ai_service
from app.services.ai.schemas import (
    JobAnalysisResponse, ResumeMatchResponse, ResumeImprovementResponse,
    PreparationPlanResponse, InterviewPrepResponse, CareerInsightsResponse
)
from app.repositories.job_repository import JobRepository

router = APIRouter()

# --- Repository Dependencies ---
def get_job_repo(db: Database = Depends(get_db)): return JobRepository(db)

# Since we don't have all repository implementations fully fleshed out in context, we will fetch directly from DB where safe.
# E.g. db.resumes, db.interviews, db.user_skills

# --- Rate Limiting & Tracking ---
def check_rate_limit(db: Database, user_id: str, operation: str, limit: int):
    today = datetime.utcnow().strftime("%Y-%m-%d")
    usage = db.ai_usage.find_one({"user_id": user_id, "operation": operation, "date": today})
    
    if usage and usage.get("requests", 0) >= limit:
        raise HTTPException(status_code=429, detail=f"AI rate limit exceeded for {operation}. Please try again tomorrow.")
        
    db.ai_usage.update_one(
        {"user_id": user_id, "operation": operation, "date": today},
        {"$inc": {"requests": 1}},
        upsert=True
    )

def log_ai_history(db: Database, user_id: str, operation: str, entity_id: str, model: str):
    db.ai_history.insert_one({
        "user_id": user_id,
        "operation": operation,
        "entity_id": entity_id,
        "model_used": model,
        "prompt_version": "v1",
        "created_at": datetime.utcnow()
    })

# --- Request Models ---
class ResumeMatchRequest(BaseModel):
    job_id: str
    resume_id: str

class ResumeImproveRequest(BaseModel):
    job_id: str
    original_bullet: str

class PrepPlanRequest(BaseModel):
    job_id: str
    time_available: str

# --- Endpoints ---
from app.services.ai.schemas import JDExtractionResponse, JDExtractionRequest

@router.post("/parse-jd", response_model=JDExtractionResponse)
@limiter.limit("20/minute")
def parse_jd(
    request: Request,
    req: JDExtractionRequest,
    db: Database = Depends(get_db),
    current_user: UserInDB = Depends(get_current_user)
):
    try:
        user_id_str = str(current_user["_id"])
        check_rate_limit(db, user_id_str, "JD_PARSE", 20)
        
        response = ai_service.parse_jd_text(req.jd_text)
        log_ai_history(db, user_id_str, "JD_PARSE", "N/A", ai_service.provider.model)
        return response
    except HTTPException: raise
    except Exception as e:
        print(f"AI Error: {traceback.format_exc()}")
        raise HTTPException(status_code=500, detail="AI parsing is temporarily unavailable. Please try again.")

@router.post("/analyze-job/{job_id}", response_model=JobAnalysisResponse)
@limiter.limit("20/minute")
def analyze_job(
    request: Request,
    job_id: str,
    db: Database = Depends(get_db),
    current_user: UserInDB = Depends(get_current_user),
    job_repo: JobRepository = Depends(get_job_repo)
):
    try:
        user_id_str = str(current_user["_id"])
        check_rate_limit(db, user_id_str, "JOB_ANALYSIS", 20)
        
        job = job_repo.get_job_by_id(job_id)
        if not job: raise HTTPException(status_code=404, detail="Job not found")
            
        user_skills_cursor = db.user_skills.find({"user_id": user_id_str})
        user_skills = []
        for us in user_skills_cursor:
            skill = db.skills.find_one({"_id": ObjectId(us["skill_id"])})
            if skill: user_skills.append(skill)
            
        response = ai_service.analyze_job(job, current_user, user_skills)
        log_ai_history(db, user_id_str, "JOB_ANALYSIS", job_id, ai_service.provider.model)
        return response
    except HTTPException: raise
    except Exception as e:
        print(f"AI Error: {traceback.format_exc()}")
        raise HTTPException(status_code=500, detail="AI analysis is temporarily unavailable. Your existing data is safe. Please try again.")

from app.services.ai.schemas import ATSAnalysisResponse, ResumeSuggestionsResponse, ResumeSummaryResponse
from app.services.ai.ats_scorer import ats_scorer

@router.post("/ats-analysis", response_model=ATSAnalysisResponse)
@limiter.limit("20/minute")
def analyze_ats(
    request: Request,
    req: ResumeMatchRequest,
    db: Database = Depends(get_db),
    current_user: UserInDB = Depends(get_current_user),
    job_repo: JobRepository = Depends(get_job_repo)
):
    try:
        user_id_str = str(current_user["_id"])
        check_rate_limit(db, user_id_str, "ATS_ANALYSIS", 15)
        
        job = job_repo.get_job_by_id(req.job_id)
        resume = db.resumes.find_one({"_id": ObjectId(req.resume_id), "user_id": user_id_str})
        
        if not job or not resume: raise HTTPException(status_code=404, detail="Job or Resume not found")
        
        # Check cache
        job_ver = job.get("version", 1)
        res_ver = resume.get("version", 1)
        cache_query = {
            "user_id": user_id_str,
            "resume_id": req.resume_id,
            "resume_version": res_ver,
            "job_id": req.job_id,
            "job_version": job_ver,
            "algorithm_version": "V1"
        }
        cached = db.resume_analyses.find_one(cache_query)
        if cached:
            # Reconstruct response from cache
            return ATSAnalysisResponse(**cached)
            
        # Run AI
        response = ai_service.ats_analysis(job, resume)
        
        # Calculate deterministic score
        struct_score = ats_scorer.compute_structure_score(resume)
        # Using a dummy text for readability heuristics since structured resume is complex
        read_score = ats_scorer.compute_readability_score(resume.get("summary", ""))
        
        scores = ats_scorer.calculate_score(
            response.keyword_match_pct,
            response.skill_match_pct,
            response.experience_relevance_pct,
            struct_score,
            read_score
        )
        
        response.scores = scores
        
        # Save to DB
        analysis_doc = {
            **cache_query,
            "keyword_match_pct": response.keyword_match_pct,
            "skill_match_pct": response.skill_match_pct,
            "experience_relevance_pct": response.experience_relevance_pct,
            "scores": scores.model_dump(),
            "matched_keywords": response.matched_keywords,
            "missing_keywords": response.missing_keywords,
            "structure_issues": response.structure_issues,
            "recommendations": response.recommendations,
            "created_at": datetime.utcnow()
        }
        db.resume_analyses.insert_one(analysis_doc)
        
        log_ai_history(db, user_id_str, "ATS_ANALYSIS", req.resume_id, ai_service.provider.model)
        return response
    except HTTPException: raise
    except Exception as e:
        print(f"AI Error: {traceback.format_exc()}")
        raise HTTPException(status_code=500, detail="ATS analysis is temporarily unavailable.")

@router.post("/resume-suggestions", response_model=ResumeSuggestionsResponse)
@limiter.limit("20/minute")
def get_resume_suggestions(
    request: Request,
    req: ResumeMatchRequest,
    db: Database = Depends(get_db),
    current_user: UserInDB = Depends(get_current_user),
    job_repo: JobRepository = Depends(get_job_repo)
):
    try:
        user_id_str = str(current_user["_id"])
        check_rate_limit(db, user_id_str, "RESUME_SUGGESTIONS", 10)
        
        job = job_repo.get_job_by_id(req.job_id)
        resume = db.resumes.find_one({"_id": ObjectId(req.resume_id), "user_id": user_id_str})
        
        if not job or not resume: raise HTTPException(status_code=404, detail="Job or Resume not found")
            
        response = ai_service.resume_suggestions(job, resume)
        log_ai_history(db, user_id_str, "RESUME_SUGGESTIONS", req.resume_id, ai_service.provider.model)
        return response
    except HTTPException: raise
    except Exception as e:
        raise HTTPException(status_code=500, detail="AI suggestions are temporarily unavailable.")

@router.post("/resume-summary", response_model=ResumeSummaryResponse)
@limiter.limit("20/minute")
def get_resume_summary(
    request: Request,
    req: ResumeMatchRequest,
    db: Database = Depends(get_db),
    current_user: UserInDB = Depends(get_current_user),
    job_repo: JobRepository = Depends(get_job_repo)
):
    try:
        user_id_str = str(current_user["_id"])
        check_rate_limit(db, user_id_str, "RESUME_SUMMARY", 10)
        
        job = job_repo.get_job_by_id(req.job_id)
        resume = db.resumes.find_one({"_id": ObjectId(req.resume_id), "user_id": user_id_str})
        
        if not job or not resume: raise HTTPException(status_code=404, detail="Job or Resume not found")
            
        response = ai_service.resume_summary(job, resume)
        log_ai_history(db, user_id_str, "RESUME_SUMMARY", req.resume_id, ai_service.provider.model)
        return response
    except HTTPException: raise
    except Exception as e:
        raise HTTPException(status_code=500, detail="AI summary is temporarily unavailable.")

@router.post("/resume-match", response_model=ResumeMatchResponse)
@limiter.limit("20/minute")
def match_resume(
    request: Request,
    req: ResumeMatchRequest,
    db: Database = Depends(get_db),
    current_user: UserInDB = Depends(get_current_user),
    job_repo: JobRepository = Depends(get_job_repo)
):
    try:
        user_id_str = str(current_user["_id"])
        check_rate_limit(db, user_id_str, "RESUME_MATCH", 10)
        
        job = job_repo.get_job_by_id(req.job_id)
        resume = db.resumes.find_one({"_id": ObjectId(req.resume_id), "user_id": user_id_str})
        
        if not job or not resume: raise HTTPException(status_code=404, detail="Job or Resume not found")
            
        response = ai_service.match_resume(job, resume)
        log_ai_history(db, user_id_str, "RESUME_MATCH", req.resume_id, ai_service.provider.model)
        return response
    except HTTPException: raise
    except Exception as e:
        raise HTTPException(status_code=500, detail="AI analysis is temporarily unavailable.")

@router.post("/improve-resume-bullet", response_model=ResumeImprovementResponse)
@limiter.limit("20/minute")
def improve_resume_bullet(
    request: Request,
    req: ResumeImproveRequest,
    db: Database = Depends(get_db),
    current_user: UserInDB = Depends(get_current_user),
    job_repo: JobRepository = Depends(get_job_repo)
):
    try:
        user_id_str = str(current_user["_id"])
        check_rate_limit(db, user_id_str, "RESUME_IMPROVEMENT", 15)
        
        job = job_repo.get_job_by_id(req.job_id)
        if not job: raise HTTPException(status_code=404, detail="Job not found")
            
        response = ai_service.improve_resume_bullet(job, req.original_bullet)
        log_ai_history(db, user_id_str, "RESUME_IMPROVEMENT", req.job_id, ai_service.provider.model)
        return response
    except HTTPException: raise
    except Exception as e:
        raise HTTPException(status_code=500, detail="AI analysis is temporarily unavailable.")

@router.post("/preparation-plan", response_model=PreparationPlanResponse)
@limiter.limit("20/minute")
def generate_preparation_plan(
    request: Request,
    req: PrepPlanRequest,
    db: Database = Depends(get_db),
    current_user: UserInDB = Depends(get_current_user),
    job_repo: JobRepository = Depends(get_job_repo)
):
    try:
        user_id_str = str(current_user["_id"])
        check_rate_limit(db, user_id_str, "PREPARATION_PLAN", 10)
        
        job = job_repo.get_job_by_id(req.job_id)
        if not job: raise HTTPException(status_code=404, detail="Job not found")
        
        user_skills_cursor = db.user_skills.find({"user_id": user_id_str})
        user_skills = []
        for us in user_skills_cursor:
            skill = db.skills.find_one({"_id": ObjectId(us["skill_id"])})
            if skill: user_skills.append(skill)
            
        response = ai_service.generate_preparation_plan(job, user_skills, req.time_available)
        log_ai_history(db, user_id_str, "PREPARATION_PLAN", req.job_id, ai_service.provider.model)
        return response
    except HTTPException: raise
    except Exception as e:
        raise HTTPException(status_code=500, detail="AI analysis is temporarily unavailable.")

@router.post("/interview-prep/{interview_id}", response_model=InterviewPrepResponse)
@limiter.limit("20/minute")
def generate_interview_prep(
    request: Request,
    interview_id: str,
    db: Database = Depends(get_db),
    current_user: UserInDB = Depends(get_current_user),
    job_repo: JobRepository = Depends(get_job_repo)
):
    try:
        user_id_str = str(current_user["_id"])
        check_rate_limit(db, user_id_str, "INTERVIEW_PREP", 10)
        
        interview = db.interviews.find_one({"_id": ObjectId(interview_id), "user_id": user_id_str})
        if not interview: raise HTTPException(status_code=404, detail="Interview not found")
            
        job = job_repo.get_job_by_id(str(interview.get("job_id")))
        company = db.companies.find_one({"_id": ObjectId(interview.get("company_id"))})
        
        # Get active resume
        resume = db.resumes.find_one({"user_id": user_id_str, "is_default": True}) or db.resumes.find_one({"user_id": user_id_str})
        
        response = ai_service.generate_interview_prep(job or {}, resume or {}, company or {})
        log_ai_history(db, user_id_str, "INTERVIEW_PREP", interview_id, ai_service.provider.model)
        return response
    except HTTPException: raise
    except Exception as e:
        raise HTTPException(status_code=500, detail="AI analysis is temporarily unavailable.")

@router.get("/career-insights", response_model=CareerInsightsResponse)
@limiter.limit("20/minute")
def generate_career_insights(
    request: Request,
    db: Database = Depends(get_db),
    current_user: UserInDB = Depends(get_current_user)
):
    try:
        user_id_str = str(current_user["_id"])
        check_rate_limit(db, user_id_str, "CAREER_INSIGHTS", 5)
        
        # Fetching raw analytics logic (simplified version of analytics repo logic)
        pipeline = [
            {"$match": {"user_id": user_id_str}},
            {"$group": {
                "_id": "$status",
                "count": {"$sum": 1}
            }}
        ]
        status_counts = list(db.applications.aggregate(pipeline))
        
        # We would typically use analytics repository, but we mock it here for context
        analytics_context = {
            "application_status_counts": status_counts,
            "total_interviews": db.interviews.count_documents({"user_id": user_id_str}),
            "total_saved_jobs": db.job_bookmarks.count_documents({"user_id": user_id_str})
        }
        
        response = ai_service.generate_career_insights(analytics_context)
        log_ai_history(db, user_id_str, "CAREER_INSIGHTS", "all", ai_service.provider.model)
        return response
    except HTTPException: raise
    except Exception as e:
        raise HTTPException(status_code=500, detail="AI analysis is temporarily unavailable.")

@router.get("/history")
def get_ai_history(
    db: Database = Depends(get_db),
    current_user: UserInDB = Depends(get_current_user)
):
    user_id_str = str(current_user["_id"])
    cursor = db.ai_history.find({"user_id": user_id_str}).sort("created_at", -1).limit(50)
    
    # We map object id manually
    history = []
    for doc in cursor:
        doc["id"] = str(doc["_id"])
        del doc["_id"]
        history.append(doc)
    return {"history": history}
