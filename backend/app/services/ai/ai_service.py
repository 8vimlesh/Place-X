from app.services.ai.provider import get_ai_provider
from app.services.ai.schemas import (
    JobAnalysisResponse, ResumeMatchResponse, ResumeImprovementResponse,
    PreparationPlanResponse, InterviewPrepResponse, CareerInsightsResponse
)
from app.services.ai.prompt_manager import PromptManager
from app.services.ai.context_builder import ContextBuilder
from typing import Dict, Any

class AIService:
    def __init__(self):
        self.provider = get_ai_provider()

    def analyze_job(self, job_dict: Dict, user_dict: Dict, user_skills: list) -> JobAnalysisResponse:
        job_context = ContextBuilder.build_job_context(job_dict)
        user_context = ContextBuilder.build_user_profile_context(user_dict, user_skills)
        prompt = PromptManager.build_job_analysis_prompt(job_context, user_context)
        
        return self.provider.generate_structured_response(prompt, JobAnalysisResponse)

    def match_resume(self, job_dict: Dict, resume_dict: Dict) -> ResumeMatchResponse:
        job_context = ContextBuilder.build_job_context(job_dict)
        resume_context = ContextBuilder.build_resume_context(resume_dict)
        prompt = PromptManager.build_resume_match_prompt(job_context, resume_context)
        
        return self.provider.generate_structured_response(prompt, ResumeMatchResponse)
        
    def improve_resume_bullet(self, job_dict: Dict, original_bullet: str) -> ResumeImprovementResponse:
        job_context = ContextBuilder.build_job_context(job_dict)
        prompt = PromptManager.build_resume_improvement_prompt(job_context, original_bullet)
        
        return self.provider.generate_structured_response(prompt, ResumeImprovementResponse)

    def generate_preparation_plan(self, job_dict: Dict, user_skills: list, time_available: str) -> PreparationPlanResponse:
        job_context = ContextBuilder.build_job_context(job_dict)
        # Simplified context for skills
        skills_context = ContextBuilder._safe_json_dumps([s.get("name") for s in user_skills if isinstance(s, dict)])
        prompt = PromptManager.build_preparation_plan_prompt(job_context, skills_context, time_available)
        
        return self.provider.generate_structured_response(prompt, PreparationPlanResponse)

    def generate_interview_prep(self, job_dict: Dict, resume_dict: Dict, company_dict: Dict) -> InterviewPrepResponse:
        job_context = ContextBuilder.build_job_context(job_dict)
        resume_context = ContextBuilder.build_resume_context(resume_dict)
        company_context = ContextBuilder.build_company_context(company_dict)
        prompt = PromptManager.build_interview_prep_prompt(job_context, resume_context, company_context)
        
        return self.provider.generate_structured_response(prompt, InterviewPrepResponse)

    def generate_career_insights(self, analytics_dict: Dict) -> CareerInsightsResponse:
        analytics_context = ContextBuilder.build_analytics_context(analytics_dict)
        prompt = PromptManager.build_career_insights_prompt(analytics_context)
        
        return self.provider.generate_structured_response(prompt, CareerInsightsResponse)

    def ats_analysis(self, job_dict: Dict, resume_dict: Dict):
        job_context = ContextBuilder.build_job_context(job_dict)
        resume_context = ContextBuilder.build_resume_context(resume_dict)
        prompt = PromptManager.build_ats_analysis_prompt(job_context, resume_context)
        from app.services.ai.schemas import ATSAnalysisResponse
        return self.provider.generate_structured_response(prompt, ATSAnalysisResponse)

    def resume_suggestions(self, job_dict: Dict, resume_dict: Dict):
        job_context = ContextBuilder.build_job_context(job_dict)
        resume_context = ContextBuilder.build_resume_context(resume_dict)
        prompt = PromptManager.build_resume_suggestions_prompt(job_context, resume_context)
        from app.services.ai.schemas import ResumeSuggestionsResponse
        return self.provider.generate_structured_response(prompt, ResumeSuggestionsResponse)

    def resume_summary(self, job_dict: Dict, resume_dict: Dict):
        job_context = ContextBuilder.build_job_context(job_dict)
        resume_context = ContextBuilder.build_resume_context(resume_dict)
        prompt = PromptManager.build_resume_summary_prompt(job_context, resume_context)
        from app.services.ai.schemas import ResumeSummaryResponse
        return self.provider.generate_structured_response(prompt, ResumeSummaryResponse)

    def parse_jd_text(self, jd_text: str):
        prompt = PromptManager.build_jd_extraction_prompt(jd_text)
        from app.services.ai.schemas import JDExtractionResponse
        return self.provider.generate_structured_response(prompt, JDExtractionResponse)

# Singleton instance for dependency injection
ai_service = AIService()
