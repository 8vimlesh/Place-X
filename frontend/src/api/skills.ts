import { client } from './client';

export interface GlobalSkill {
  _id?: string;
  name: string;
  category: string;
  normalized_name?: string;
}

export interface UserSkill {
  _id?: string;
  skill_id: string;
  proficiency: string;
  years_of_experience?: number;
  skill?: GlobalSkill;
}

export interface JobSkillGap {
  job_id: string;
  match_summary: {
    matched: number;
    partial: number;
    missing: number;
  };
  skills: {
    skill_id: string;
    name: string;
    required_level: string;
    user_level: string | null;
    status: 'matched' | 'partial' | 'missing';
    is_required: boolean;
  }[];
}

export const skillsApi = {
  // Global skills
  searchSkills: async (q: string) => {
    const response = await client.get<GlobalSkill[]>('/skills', { params: { q } });
    return response.data;
  },
  createSkill: async (name: string, category: string = 'Other') => {
    const response = await client.post<GlobalSkill>('/skills', { name, category });
    return response.data;
  },

  // User skills
  listMySkills: async () => {
    const response = await client.get<UserSkill[]>('/skills/me');
    return response.data;
  },
  addMySkill: async (skill_id: string, proficiency: string, years_of_experience?: number) => {
    const response = await client.post<UserSkill>('/skills/me', { skill_id, proficiency, years_of_experience });
    return response.data;
  },
  updateMySkill: async (id: string, proficiency?: string, years_of_experience?: number) => {
    const response = await client.patch<UserSkill>(`/skills/me/${id}`, { proficiency, years_of_experience });
    return response.data;
  },
  deleteMySkill: async (id: string) => {
    const response = await client.delete(`/skills/me/${id}`);
    return response.data;
  },

  // Job gap
  getJobSkillGap: async (jobId: string) => {
    const response = await client.get<JobSkillGap>(`/jobs/${jobId}/skill-gap`);
    return response.data;
  }
};
