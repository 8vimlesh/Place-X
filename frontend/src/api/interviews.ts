import { client } from './client';
import { PaginatedResponse, Application, Company, Job } from '../types';

export interface Interview {
  _id?: string;
  application_id: string;
  round_number?: number;
  round_name: string;
  interview_type: string;
  scheduled_at?: string;
  duration_minutes?: number;
  timezone?: string;
  interviewer_name?: string;
  location?: string;
  meeting_url?: string;
  status: string;
  result: string;
  notes?: string;
  created_at?: string;
  updated_at?: string;
}

export interface InterviewWithRelations extends Interview {
  application?: Application;
  company?: Company;
  job?: Job;
}

export interface InterviewStats {
  Total: number;
  Upcoming: number;
  Completed: number;
  Passed: number;
  Failed: number;
}

export const interviewsApi = {
  list: async (params?: any) => {
    const response = await client.get<PaginatedResponse<InterviewWithRelations>>('/interviews', { params });
    return response.data;
  },

  getStats: async () => {
    const response = await client.get<InterviewStats>('/interviews/stats');
    return response.data;
  },

  get: async (id: string) => {
    const response = await client.get<InterviewWithRelations>(`/interviews/${id}`);
    return response.data;
  },
  
  create: async (data: Partial<Interview>) => {
    const response = await client.post<Interview>('/interviews', data);
    return response.data;
  },
  
  update: async (id: string, data: Partial<Interview>) => {
    const response = await client.patch<Interview>(`/interviews/${id}`, data);
    return response.data;
  },
  
  delete: async (id: string) => {
    const response = await client.delete(`/interviews/${id}`);
    return response.data;
  },
};
