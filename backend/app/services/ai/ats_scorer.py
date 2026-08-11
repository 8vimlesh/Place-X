import re
from typing import Dict, List, Any
from app.schemas.resume_analysis import ATSScoreBreakdown

# Centralized ATS Score Weights
ATS_SCORE_WEIGHTS = {
    "keyword_match": 30,
    "skill_match": 25,
    "experience_relevance": 20,
    "structure": 15,
    "readability": 10
}

class ATSScorer:
    def __init__(self):
        self.weights = ATS_SCORE_WEIGHTS

    def calculate_score(self, 
                        keyword_match_pct: float,
                        skill_match_pct: float,
                        experience_relevance_pct: float,
                        structure_pct: float,
                        readability_pct: float) -> ATSScoreBreakdown:
        """
        Calculates the deterministic ATS score based on percentage matches (0.0 to 1.0).
        """
        kw_score = int(keyword_match_pct * self.weights["keyword_match"])
        skill_score = int(skill_match_pct * self.weights["skill_match"])
        exp_score = int(experience_relevance_pct * self.weights["experience_relevance"])
        struct_score = int(structure_pct * self.weights["structure"])
        read_score = int(readability_pct * self.weights["readability"])
        
        overall = kw_score + skill_score + exp_score + struct_score + read_score
        
        return ATSScoreBreakdown(
            overall=overall,
            keywords=kw_score,
            skills=skill_score,
            experience=exp_score,
            structure=struct_score,
            readability=read_score
        )

    def compute_structure_score(self, resume: dict) -> float:
        """
        Basic deterministic heuristic for structure.
        """
        score = 0.0
        if resume.get("contact") and resume["contact"].get("email"): score += 0.2
        if resume.get("summary"): score += 0.2
        if resume.get("experience"): score += 0.3
        if resume.get("education"): score += 0.2
        if resume.get("skills"): score += 0.1
        
        return min(score, 1.0)
        
    def compute_readability_score(self, resume_text: str) -> float:
        """
        Basic heuristic for readability based on sentence length and bullet points.
        In a real app, this would use NLP metrics like Flesch-Kincaid.
        """
        if not resume_text or len(resume_text.strip()) == 0:
            return 0.0
            
        # Just a rough proxy: penalize extremely long blocks of text without line breaks
        lines = resume_text.split('\n')
        avg_line_len = sum(len(l) for l in lines) / max(len(lines), 1)
        
        if avg_line_len < 100:
            return 1.0
        elif avg_line_len < 150:
            return 0.8
        elif avg_line_len < 200:
            return 0.5
        return 0.2

ats_scorer = ATSScorer()
