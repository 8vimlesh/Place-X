import { client as api } from './client';

export interface JobSkill {
  skill_id: string;
  name: string;
  required_level: string;
  is_required: boolean;
}

export interface Job {
  _id: string;
  company_id: string;
  title: string;
  job_code?: string;
  department?: string;
  job_type: string;
  work_mode: string;
  locations: string[];
  description?: string;
  application_url?: string;
  ctc?: string;
  salary_min?: number;
  salary_max?: number;
  stipend?: number;
  experience_required?: string;
  minimum_cgpa?: number;
  graduation_year?: number;
  eligible_branches: string[];
  eligibility_criteria?: string;
  application_deadline?: string;
  skills: JobSkill[];
  is_archived: boolean;
  created_at: string;
  updated_at: string;
  company?: any;
  user_relationship?: {
    bookmarked: boolean;
    application_id?: string;
    application_status?: string;
    applied_at?: string;
  };
}

export interface JobFilters {
  q?: string;
  location?: string;
  job_type?: string;
  work_mode?: string;
  company_id?: string;
  skills?: string[];
  salary_min?: number;
  salary_max?: number;
  application_status?: string;
  deadline?: string;
  sort?: string;
  page?: number;
  limit?: number;
}

export interface JobsResponse {
  data: Job[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

export interface JobEligibilityStatus {
  status: 'Eligible' | 'Possibly Eligible' | 'Not Eligible' | 'Unknown';
  details: string[];
}

export interface JobSkillMatchSummary {
  strong_coverage: number;
  partial_coverage: number;
  missing: number;
  matched_skills: string[];
  missing_skills: string[];
}

export interface JobApplicationIntelligence {
  applied: boolean;
  status?: string;
  application_id?: string;
  applied_at?: string;
}

export interface JobIntelligence {
  eligibility: JobEligibilityStatus;
  skill_match: JobSkillMatchSummary;
  application_status: JobApplicationIntelligence;
  relevance_score: number;
  relevance_reasons: string[];
  deadline_status: 'Active' | 'Closing Soon' | 'Expired';
}

export const getJobs = async (filters: JobFilters): Promise<JobsResponse> => {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      if (Array.isArray(value)) {
        value.forEach(v => params.append(key, v));
      } else {
        params.append(key, value.toString());
      }
    }
  });
  const response = await api.get(`/api/v1/jobs?${params.toString()}`);
  return response.data;
};

export const getJob = async (id: string): Promise<Job> => {
  const response = await api.get(`/api/v1/jobs/${id}`);
  return response.data;
};

export const getJobIntelligence = async (id: string): Promise<JobIntelligence> => {
  const response = await api.get(`/api/v1/jobs/${id}/intelligence`);
  return response.data;
};

export const saveJob = async (id: string): Promise<void> => {
  await api.post(`/api/v1/jobs/${id}/save`);
};

export const unsaveJob = async (id: string): Promise<void> => {
  await api.delete(`/api/v1/jobs/${id}/save`);
};

export const getSavedJobs = async (): Promise<Job[]> => {
  const response = await api.get(`/api/v1/users/me/saved-jobs`);
  return response.data;
};

export const createJob = async (data: Partial<Job>): Promise<Job> => {
  const response = await api.post(`/api/v1/jobs`, data);
  return response.data;
};
