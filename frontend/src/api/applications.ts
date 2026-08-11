import { client } from './client';
import { Application, PaginatedResponse, Company, Job } from '../types';

export interface ApplicationWithRelations extends Application {
  company?: Company;
  job?: Job;
}

export interface ApplicationOverview {
  application: Application;
  company: Company;
  job: Job;
  status_history: Array<{
    _id: string;
    application_id: string;
    user_id: string;
    old_status: string;
    new_status: string;
    note: string;
    changed_at: string;
  }>;
  interviews?: any[];
  assessments?: any[];
}

export interface ApplicationStats {
  Total: number;
  Active: number;
  Shortlisted: number;
  Interviews: number;
  Selected: number;
  Rejected: number;
}

export const applicationsApi = {
  list: async (params?: any) => {
    const response = await client.get<PaginatedResponse<ApplicationWithRelations>>('/applications', { params });
    return response.data;
  },

  getStats: async () => {
    const response = await client.get<ApplicationStats>('/applications/stats');
    return response.data;
  },

  get: async (id: string) => {
    const response = await client.get<ApplicationWithRelations>(`/applications/${id}`);
    return response.data;
  },

  getOverview: async (id: string) => {
    const response = await client.get<ApplicationOverview>(`/applications/${id}/overview`);
    return response.data;
  },
  
  create: async (data: Partial<Application>) => {
    const response = await client.post<Application>('/applications', data);
    return response.data;
  },
  
  updateStatus: async (id: string, status: string, note?: string) => {
    const response = await client.patch<Application>(`/applications/${id}`, { status, note });
    return response.data;
  },

  updateFollowUp: async (id: string, follow_up_at: string | null) => {
    const response = await client.patch<Application>(`/applications/${id}/follow-up`, { follow_up_at });
    return response.data;
  },
  
  delete: async (id: string) => {
    const response = await client.delete(`/applications/${id}`);
    return response.data;
  },
};
