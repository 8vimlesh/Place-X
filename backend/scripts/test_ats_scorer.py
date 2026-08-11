from app.services.ai.ats_scorer import ats_scorer

resume_data = {
    "contact": {"email": "test@test.com"},
    "summary": "Experienced software engineer",
    "experience": [{"title": "Software Engineer"}],
    "education": [{"degree": "BSc Computer Science"}],
    "skills": ["Python", "React"]
}

# 1. Test structure score
struct_score = ats_scorer.compute_structure_score(resume_data)
assert struct_score >= 0.9, f"Expected near perfect structure, got {struct_score}"

# 2. Test readability
read_score = ats_scorer.compute_readability_score(resume_data["summary"])
assert read_score == 1.0, f"Expected 1.0 readability, got {read_score}"

# 3. Test calculation (perfect)
scores = ats_scorer.calculate_score(
    keyword_match_pct=1.0,
    skill_match_pct=1.0,
    experience_relevance_pct=1.0,
    structure_pct=struct_score,
    readability_pct=read_score
)

print(f"Overall ATS Score: {scores.overall}")
print(f"Breakdown: {scores.model_dump()}")
print("Scoring logic verified!")
