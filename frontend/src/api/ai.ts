import { client as api } from './client';

export interface JobAnalysisResponse {
  summary: string;
  role_overview: string;
  key_responsibilities: string[];
  required_skills: string[];
  preferred_skills: string[];
  user_strengths: string[];
  skill_gaps: string[];
  eligibility_notes: string[];
  preparation_priorities: string[];
  interview_topics: string[];
  application_advice: string[];
  confidence: "high" | "medium" | "low";
}

export interface ResumeMatchResponse {
  summary: string;
  matched_skills: string[];
  missing_skills: string[];
  matching_experience: string[];
  weak_areas: string[];
  keyword_gaps: string[];
  suggested_improvements: string[];
  confidence: "high" | "medium" | "low";
}

export interface ResumeImprovementResponse {
  improved_bullet: string;
  reason: string;
  keywords_incorporated: string[];
}

export interface DailyPlanItem {
  day: number;
  topic: string;
  duration_hours: number;
}

export interface PreparationPlanResponse {
  goal: string;
  priority_topics: string[];
  daily_plan: DailyPlanItem[];
  practice_tasks: string[];
  interview_topics: string[];
  assessment_topics: string[];
  confidence: "high" | "medium" | "low";
}

export interface InterviewPrepResponse {
  likely_topics: string[];
  technical_questions: string[];
  behavioral_questions: string[];
  project_questions: string[];
  company_questions: string[];
  preparation_priorities: string[];
  confidence: "high" | "medium" | "low";
}

export interface CareerInsightsResponse {
  strongest_role: string;
  strongest_source: string;
  common_skill_gaps: string[];
  interview_conversion: string;
  recommended_focus: string;
  confidence: "high" | "medium" | "low";
}

export interface ATSScoreBreakdown {
  overall: number;
  keywords: number;
  skills: number;
  experience: number;
  structure: number;
  readability: number;
}

export interface ATSAnalysisResponse {
  keyword_match_pct: number;
  skill_match_pct: number;
  experience_relevance_pct: number;
  matched_keywords: string[];
  missing_keywords: string[];
  structure_issues: string[];
  recommendations: string[];
  scores: ATSScoreBreakdown | null;
}

export interface ResumeSuggestionItem {
  section: string;
  original_text: string;
  suggested_text: string;
  reason: string;
}

export interface ResumeSuggestionsResponse {
  suggestions: ResumeSuggestionItem[];
  confidence: "high" | "medium" | "low";
}

export interface ResumeSummaryResponse {
  summary: string;
}

export const aiAPI = {
  analyzeJob: async (jobId: string): Promise<JobAnalysisResponse> => {
    const { data } = await api.post(`/ai/analyze-job/${jobId}`);
    return data;
  },

  matchResume: async (jobId: string, resumeId: string): Promise<ResumeMatchResponse> => {
    const { data } = await api.post('/ai/resume-match', { job_id: jobId, resume_id: resumeId });
    return data;
  },

  improveResumeBullet: async (jobId: string, originalBullet: string): Promise<ResumeImprovementResponse> => {
    const { data } = await api.post('/ai/improve-resume-bullet', { job_id: jobId, original_bullet: originalBullet });
    return data;
  },

  generatePreparationPlan: async (jobId: string, timeAvailable: string): Promise<PreparationPlanResponse> => {
    const { data } = await api.post('/ai/preparation-plan', { job_id: jobId, time_available: timeAvailable });
    return data;
  },

  generateInterviewPrep: async (interviewId: string): Promise<InterviewPrepResponse> => {
    const { data } = await api.post(`/ai/interview-prep/${interviewId}`);
    return data;
  },

  getCareerInsights: async (): Promise<CareerInsightsResponse> => {
    const { data } = await api.get('/ai/career-insights');
    return data;
  },

  analyzeATS: async (jobId: string, resumeId: string): Promise<ATSAnalysisResponse> => {
    const { data } = await api.post('/ai/ats-analysis', { job_id: jobId, resume_id: resumeId });
    return data;
  },

  getResumeSuggestions: async (jobId: string, resumeId: string): Promise<ResumeSuggestionsResponse> => {
    const { data } = await api.post('/ai/resume-suggestions', { job_id: jobId, resume_id: resumeId });
    return data;
  },

  getResumeSummary: async (jobId: string, resumeId: string): Promise<ResumeSummaryResponse> => {
    const { data } = await api.post('/ai/resume-summary', { job_id: jobId, resume_id: resumeId });
    return data;
  },

  getAIHistory: async (): Promise<{ history: any[] }> => {
    const { data } = await api.get('/ai/history');
    return data;
  },

  parseJd: async (jdText: string): Promise<JDExtractionResponse> => {
    const { data } = await api.post('/ai/parse-jd', { jd_text: jdText });
    return data;
  }
};

export interface JDExtractionResponse {
  company: string;
  role: string;
  location: string;
  job_type: string;
  skills: string[];
  qualifications: string[];
  application_url: string;
  salary: string;
  confidence: "high" | "medium" | "low";
}
