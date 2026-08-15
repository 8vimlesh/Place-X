from typing import List, Optional, Literal
from pydantic import BaseModel, Field

# --------------------------
# Job Analysis Schemas
# --------------------------
class JobAnalysisResponse(BaseModel):
    summary: str = Field(description="A brief summary of the job analysis.")
    role_overview: str = Field(description="An overview of the role and its core focus.")
    key_responsibilities: List[str] = Field(description="The key responsibilities identified in the job description.")
    required_skills: List[str] = Field(description="Skills explicitly listed as required.")
    preferred_skills: List[str] = Field(description="Skills explicitly listed as preferred or nice-to-have.")
    user_strengths: List[str] = Field(description="Skills the user possesses that match the job requirements.")
    skill_gaps: List[str] = Field(description="Required or preferred skills the user is missing.")
    eligibility_notes: List[str] = Field(description="Notes regarding the user's eligibility based on experience/education.")
    preparation_priorities: List[str] = Field(description="Top 3 priorities the user should focus on to prepare for this role.")
    interview_topics: List[str] = Field(description="Likely topics that will be covered in an interview for this role.")
    application_advice: List[str] = Field(description="Specific advice for applying to this role.")
    confidence: Literal["high", "medium", "low"] = Field(description="Confidence level of this analysis based on the provided data.")

# --------------------------
# Resume Match Schemas
# --------------------------
class ResumeMatchResponse(BaseModel):
    summary: str = Field(description="A brief summary of the resume's fit for the job.")
    matched_skills: List[str] = Field(description="Skills in the resume that match the job description.")
    missing_skills: List[str] = Field(description="Skills in the job description missing from the resume.")
    matching_experience: List[str] = Field(description="Experience bullets in the resume highly relevant to the job.")
    weak_areas: List[str] = Field(description="Sections or areas of the resume that need strengthening.")
    keyword_gaps: List[str] = Field(description="Specific keywords from the job description missing in the resume.")
    suggested_improvements: List[str] = Field(description="Actionable suggestions to improve the resume for this specific job.")
    confidence: Literal["high", "medium", "low"] = Field(description="Confidence level of this analysis.")

# --------------------------
# Resume Improvement Schemas
# --------------------------
class ResumeImprovementResponse(BaseModel):
    improved_bullet: str = Field(description="The improved version of the resume bullet.")
    reason: str = Field(description="The reason for the change.")
    keywords_incorporated: List[str] = Field(description="Keywords from the job description that were incorporated.")

# --------------------------
# Preparation Plan Schemas
# --------------------------
class DailyPlanItem(BaseModel):
    day: int = Field(description="Day number (e.g., 1, 2, 3)")
    topic: str = Field(description="The topic to study or practice.")
    duration_hours: float = Field(description="Suggested duration in hours.")

class PreparationPlanResponse(BaseModel):
    goal: str = Field(description="The primary goal of this preparation plan.")
    priority_topics: List[str] = Field(description="Top 3 priority topics.")
    daily_plan: List[DailyPlanItem] = Field(description="A day-by-day preparation schedule.")
    practice_tasks: List[str] = Field(description="Actionable practice tasks.")
    interview_topics: List[str] = Field(description="Topics to review for interviews.")
    assessment_topics: List[str] = Field(description="Topics likely to appear in technical assessments.")
    confidence: Literal["high", "medium", "low"] = Field(description="Confidence level of this plan.")

# --------------------------
# Interview Prep Schemas
# --------------------------
class InterviewPrepResponse(BaseModel):
    likely_topics: List[str] = Field(description="General topics likely to be covered.")
    technical_questions: List[str] = Field(description="Likely technical questions.")
    behavioral_questions: List[str] = Field(description="Likely behavioral questions related to the user's profile.")
    project_questions: List[str] = Field(description="Questions likely to be asked about the user's projects.")
    company_questions: List[str] = Field(description="Questions specific to the company and role.")
    preparation_priorities: List[str] = Field(description="Top 3 things to prioritize before the interview.")
    confidence: Literal["high", "medium", "low"] = Field(description="Confidence level of this prep.")

# --------------------------
# Career Insights Schemas
# --------------------------
class CareerInsightsResponse(BaseModel):
    strongest_role: str = Field(description="The role the user performs best in.")
    strongest_source: str = Field(description="The application source with the highest success rate.")
    common_skill_gaps: List[str] = Field(description="The most frequent skill gaps across applications.")
    interview_conversion: str = Field(description="Insights regarding interview conversion rate.")
    recommended_focus: str = Field(description="Primary recommendation for career focus.")
    confidence: Literal["high", "medium", "low"] = Field(description="Confidence level of these insights.")

# --------------------------
# Job Recommendation Schemas
# --------------------------
class JobRecommendationExplanation(BaseModel):
    job_id: str = Field(description="The ID of the recommended job.")
    explanation: str = Field(description="Explanation of why this job is recommended.")
    match_reasons: List[str] = Field(description="Specific reasons for the match (e.g., 'Matches preferred role').")
    warnings: List[str] = Field(description="Potential warnings or skill gaps.")

class JobRecommendationsResponse(BaseModel):
    recommendations: List[JobRecommendationExplanation] = Field(description="List of top recommended jobs.")
    confidence: Literal["high", "medium", "low"] = Field(description="Confidence level of these recommendations.")

from app.schemas.resume_analysis import ATSScoreBreakdown

# --------------------------
# ATS Analysis Schemas
# --------------------------
class ATSAnalysisResponse(BaseModel):
    keyword_match_pct: float = Field(description="Percentage match for keywords (0.0 to 1.0).")
    skill_match_pct: float = Field(description="Percentage match for skills (0.0 to 1.0).")
    experience_relevance_pct: float = Field(description="Percentage relevance of experience (0.0 to 1.0).")
    matched_keywords: List[str] = Field(description="Keywords found in both job and resume.")
    missing_keywords: List[str] = Field(description="Important keywords missing from resume. DO NOT add these unless user has the experience.")
    structure_issues: List[str] = Field(description="Issues with formatting or missing sections.")
    recommendations: List[str] = Field(description="Safe, actionable recommendations.")
    scores: Optional[ATSScoreBreakdown] = Field(default=None, description="Deterministic scores (calculated post-AI).")

# --------------------------
# Resume Suggestions Schemas
# --------------------------
class ResumeSuggestionItem(BaseModel):
    section: str = Field(description="The section to improve (e.g. 'summary', 'experience: Company X').")
    original_text: str = Field(description="The original text (leave empty if adding something new but safe).")
    suggested_text: str = Field(description="The improved text.")
    reason: str = Field(description="Why this change is suggested.")

class ResumeSuggestionsResponse(BaseModel):
    suggestions: List[ResumeSuggestionItem] = Field(description="List of suggestions for the resume.")
    confidence: Literal["high", "medium", "low"] = Field(description="Confidence level of these suggestions.")

# --------------------------
# Resume Summary Schemas
# --------------------------
class ResumeSummaryResponse(BaseModel):
    summary: str = Field(description="A powerful 3-4 sentence job-specific summary.")

# --------------------------
# JD Extraction Schemas
# --------------------------
class JDExtractionRequest(BaseModel):
    jd_text: str = Field(description="The raw job description text pasted by the user.")

class JDExtractionResponse(BaseModel):
    company: str = Field(description="The name of the company.")
    role: str = Field(description="The job title or role.")
    location: str = Field(description="The location of the job, or 'Remote'.")
    job_type: str = Field(description="The type of job (e.g. 'Full Time', 'Part Time', 'Internship').")
    skills: List[str] = Field(description="List of required or preferred skills.")
    qualifications: List[str] = Field(description="Required qualifications (e.g., 'Bachelor\\'s degree in CS').")
    application_url: str = Field(description="The application URL if provided, otherwise empty.")
    salary: str = Field(description="The stated CTC or salary range if provided, otherwise empty.")
    confidence: Literal["high", "medium", "low"] = Field(description="Confidence level of this extraction.")
