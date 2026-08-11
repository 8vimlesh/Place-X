from typing import Optional
from bson import ObjectId
from app.repositories.job_repository import JobRepository
from app.schemas.job import JobIntelligenceResponse, JobEligibilityStatus, JobSkillMatchSummary, JobApplicationIntelligence
from datetime import datetime, timezone

class JobService:
    def __init__(self, repository: JobRepository, db):
        self.repository = repository
        self.db = db
        self.users = db.users

    def get_job_intelligence(self, job_id: str, user_id: str) -> Optional[JobIntelligenceResponse]:
        try:
            j_id = ObjectId(job_id)
            u_id = ObjectId(user_id)
        except:
            return None

        job = self.repository.get(job_id)
        if not job:
            return None

        user = self.users.find_one({"_id": u_id})
        if not user:
            return None

        # 1. Eligibility
        eligibility = self._calculate_eligibility(job, user)

        # 2. Skill Match
        skill_gap = self.repository.get_skill_gap(user_id, job_id)
        matched_skills = [s["name"] for s in skill_gap["skills"] if s["status"] == "matched"]
        missing_skills = [s["name"] for s in skill_gap["skills"] if s["status"] in ["missing", "partial"]]
        
        skill_match = JobSkillMatchSummary(
            strong_coverage=skill_gap["match_summary"]["matched"],
            partial_coverage=skill_gap["match_summary"]["partial"],
            missing=skill_gap["match_summary"]["missing"],
            matched_skills=matched_skills,
            missing_skills=missing_skills
        )

        # 3. Application Status
        app = self.repository.applications.find_one({"user_id": u_id, "job_id": j_id})
        app_intel = JobApplicationIntelligence(
            applied=app is not None,
            status=app["status"] if app else None,
            application_id=str(app["_id"]) if app else None,
            applied_at=app.get("applied_date") if app else None
        )

        # 4. Deadline Status
        deadline = job.get("application_deadline")
        deadline_status = "Active"
        now = datetime.now(timezone.utc)
        if deadline:
            deadline = deadline.replace(tzinfo=timezone.utc)
            if deadline < now:
                deadline_status = "Expired"
            elif deadline <= (now + datetime.timedelta(hours=72)):
                deadline_status = "Closing Soon"

        # 5. Relevance
        score, reasons = self._calculate_relevance(job, user, skill_gap)

        return JobIntelligenceResponse(
            eligibility=eligibility,
            skill_match=skill_match,
            application_status=app_intel,
            relevance_score=score,
            relevance_reasons=reasons,
            deadline_status=deadline_status
        )

    def _calculate_eligibility(self, job: dict, user: dict) -> JobEligibilityStatus:
        details = []
        is_eligible = True
        has_unknown = False

        # CGPA
        req_cgpa = job.get("minimum_cgpa")
        if req_cgpa:
            user_cgpa = user.get("cgpa")
            if user_cgpa:
                if user_cgpa >= req_cgpa:
                    details.append(f"✓ CGPA: {user_cgpa} / Required {req_cgpa}")
                else:
                    details.append(f"✕ CGPA: {user_cgpa} / Required {req_cgpa}")
                    is_eligible = False
            else:
                details.append(f"? CGPA requirement {req_cgpa} (Your CGPA is not provided)")
                has_unknown = True

        # Graduation Year
        req_year = job.get("graduation_year")
        if req_year:
            user_year = user.get("graduation_year")
            if user_year:
                if user_year == req_year:
                    details.append(f"✓ Graduation Year: {user_year}")
                else:
                    details.append(f"✕ Graduation Year: {user_year} / Required {req_year}")
                    is_eligible = False
            else:
                details.append(f"? Graduation Year requirement {req_year} (Your graduation year is not provided)")
                has_unknown = True

        # Branch
        req_branches = job.get("eligible_branches", [])
        if req_branches:
            user_branch = user.get("branch")
            if user_branch:
                if user_branch in req_branches:
                    details.append(f"✓ Branch: {user_branch}")
                else:
                    details.append(f"✕ Branch: {user_branch} (Required: {', '.join(req_branches)})")
                    is_eligible = False
            else:
                details.append(f"? Branch requirement (Your branch is not provided)")
                has_unknown = True

        if not details:
            return JobEligibilityStatus(status="Unknown", details=["No eligibility criteria specified for this job."])

        status = "Eligible"
        if not is_eligible:
            status = "Not Eligible"
        elif has_unknown:
            status = "Possibly Eligible"

        return JobEligibilityStatus(status=status, details=details)

    def _calculate_relevance(self, job: dict, user: dict, skill_gap: dict) -> tuple[int, list]:
        score = 0
        reasons = []

        prefs = user.get("preferences", {})
        
        pref_roles = [r.lower() for r in prefs.get("preferred_roles", [])]
        if job.get("title", "").lower() in pref_roles or job.get("normalized_title", "") in pref_roles:
            score += 30
            reasons.append("Preferred role")

        pref_locs = [l.lower() for l in prefs.get("preferred_locations", [])]
        job_locs = [l.lower() for l in job.get("locations", [])]
        if any(l in pref_locs for l in job_locs):
            score += 20
            reasons.append("Preferred location")

        if job.get("job_type") in prefs.get("job_types", []):
            score += 20
            reasons.append("Preferred job type")

        if job.get("work_mode") in prefs.get("work_modes", []):
            score += 15
            reasons.append("Preferred work mode")

        # Skill match logic (if >= 80% coverage)
        total_skills = len(skill_gap["skills"])
        if total_skills > 0:
            coverage = skill_gap["match_summary"]["matched"] / total_skills
            if coverage >= 0.8:
                score += 15
                reasons.append("Strong skill match")

        return score, reasons
