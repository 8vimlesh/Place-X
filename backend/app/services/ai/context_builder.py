import json
from typing import Any, Dict

class ContextBuilder:
    """Builds clean text context from database entities for the AI to consume."""

    @staticmethod
    def _safe_json_dumps(data: Any) -> str:
        # Convert ObjectId to string if necessary, handle datetimes, etc.
        # For simplicity, assuming data is already dict or Pydantic model dict
        return json.dumps(data, default=str, indent=2)

    @staticmethod
    def build_job_context(job_dict: Dict) -> str:
        """Extracts only relevant job information."""
        context = {
            "title": job_dict.get("title", ""),
            "company": job_dict.get("company", {}).get("name", "") if isinstance(job_dict.get("company"), dict) else job_dict.get("company_name", ""),
            "description": job_dict.get("description", ""),
            "requirements": job_dict.get("requirements", []),
            "responsibilities": job_dict.get("responsibilities", []),
            "required_skills": [s.get("name") if isinstance(s, dict) else s for s in job_dict.get("skills", [])],
        }
        return ContextBuilder._safe_json_dumps(context)

    @staticmethod
    def build_user_profile_context(user_dict: Dict, skills_list: list) -> str:
        """Extracts user profile and skills."""
        context = {
            "name": f"{user_dict.get('first_name', '')} {user_dict.get('last_name', '')}".strip(),
            "target_roles": user_dict.get("preferences", {}).get("target_roles", []),
            "skills": [s.get("name") for s in skills_list if isinstance(s, dict)]
        }
        return ContextBuilder._safe_json_dumps(context)

    @staticmethod
    def build_resume_context(resume_dict: Dict) -> str:
        """Extracts resume content."""
        context = {
            "title": resume_dict.get("title", ""),
            "content": resume_dict.get("content", ""),
            "skills": resume_dict.get("skills", []),
            "experience": resume_dict.get("experience", []),
            "education": resume_dict.get("education", [])
        }
        return ContextBuilder._safe_json_dumps(context)

    @staticmethod
    def build_company_context(company_dict: Dict) -> str:
        if not company_dict:
            return "No company information available."
        
        context = {
            "name": company_dict.get("name", ""),
            "industry": company_dict.get("industry", ""),
            "description": company_dict.get("description", ""),
            "website": company_dict.get("website", "")
        }
        return ContextBuilder._safe_json_dumps(context)

    @staticmethod
    def build_analytics_context(analytics_dict: Dict) -> str:
        """Extracts analytics metrics."""
        return ContextBuilder._safe_json_dumps(analytics_dict)
