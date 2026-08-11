import { client } from './client';
import { PaginatedResponse, Application, Company, Job } from '../types';

export interface Assessment {
  _id?: string;
  application_id: string;
  title: string;
  assessment_type: string;
  platform?: string;
  url?: string;
  scheduled_date?: string;
  deadline?: string;
  duration_minutes?: number;
  status: string;
  score?: string;
  result: string;
  notes?: string;
  created_at?: string;
  updated_at?: string;
}

export interface AssessmentWithRelations extends Assessment {
  application?: Application;
  company?: Company;
  job?: Job;
}

export interface AssessmentStats {
  Total: number;
  Upcoming: number;
  Completed: number;
  Passed: number;
  Failed: number;
  Missed: number;
}

export const assessmentsApi = {
  list: async (params?: any) => {
    const response = await client.get<PaginatedResponse<AssessmentWithRelations>>('/assessments', { params });
    return response.data;
  },

  getStats: async () => {
    const response = await client.get<AssessmentStats>('/assessments/stats');
    return response.data;
  },

  get: async (id: string) => {
    const response = await client.get<AssessmentWithRelations>(`/assessments/${id}`);
    return response.data;
  },
  
  create: async (data: Partial<Assessment>) => {
    const response = await client.post<Assessment>('/assessments', data);
    return response.data;
  },
  
  update: async (id: string, data: Partial<Assessment>) => {
    const response = await client.patch<Assessment>(`/assessments/${id}`, data);
    return response.data;
  },
  
  delete: async (id: string) => {
    const response = await client.delete(`/assessments/${id}`);
    return response.data;
  },
};
