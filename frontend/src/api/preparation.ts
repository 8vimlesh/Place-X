import { client } from './client';
import { PaginatedResponse, Application, Company, Job } from '../types';

export interface PreparationTask {
  _id?: string;
  application_id?: string;
  job_id?: string;
  company_id?: string;
  skill_id?: string;
  title: string;
  description?: string;
  category: string;
  priority: string;
  status: string;
  deadline?: string;
  completed_at?: string;
  created_at?: string;
  updated_at?: string;
}

export interface PreparationTaskWithRelations extends PreparationTask {
  application?: Application;
  company?: Company;
  job?: Job;
  skill?: any;
}

export interface PreparationStats {
  total_tasks: number;
  completed: number;
  in_progress: number;
  todo: number;
  overdue: number;
}

export interface PreparationOverview {
  stats: PreparationStats;
  upcoming_tasks: PreparationTaskWithRelations[];
  high_priority_tasks: PreparationTaskWithRelations[];
}

export const preparationApi = {
  getOverview: async () => {
    const response = await client.get<PreparationOverview>('/preparation/overview');
    return response.data;
  },

  list: async (params?: any) => {
    const response = await client.get<PaginatedResponse<PreparationTaskWithRelations>>('/preparation/tasks', { params });
    return response.data;
  },

  get: async (id: string) => {
    const response = await client.get<PreparationTaskWithRelations>(`/preparation/tasks/${id}`);
    return response.data;
  },
  
  create: async (data: Partial<PreparationTask>) => {
    const response = await client.post<PreparationTask>('/preparation/tasks', data);
    return response.data;
  },
  
  update: async (id: string, data: Partial<PreparationTask>) => {
    const response = await client.patch<PreparationTask>(`/preparation/tasks/${id}`, data);
    return response.data;
  },
  
  delete: async (id: string) => {
    const response = await client.delete(`/preparation/tasks/${id}`);
    return response.data;
  },
};
