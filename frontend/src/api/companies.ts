import { client } from './client';
import { Company, Job, PaginatedResponse } from '../types';

export interface CompanyOverview {
  company: Company;
  stats: {
    jobs: number;
    applications: number;
    shortlisted: number;
    interviews: number;
    selected: number;
  };
  jobs: Job[];
  applications: any[];
  activity: any[];
}

export const companiesApi = {
  list: async (params?: any) => {
    const response = await client.get<PaginatedResponse<Company & { user_status?: string }>>('/companies', { params });
    return response.data;
  },
  
  get: async (id: string) => {
    const response = await client.get<Company>(`/companies/${id}`);
    return response.data;
  },

  getOverview: async (id: string) => {
    const response = await client.get<CompanyOverview>(`/companies/${id}/overview`);
    return response.data;
  },
  
  create: async (data: Partial<Company>) => {
    const response = await client.post<Company>('/companies', data);
    return response.data;
  },
  
  update: async (id: string, data: Partial<Company>) => {
    const response = await client.patch<Company>(`/companies/${id}`, data);
    return response.data;
  },
  
  delete: async (id: string) => {
    const response = await client.delete(`/companies/${id}`);
    return response.data;
  },
};
