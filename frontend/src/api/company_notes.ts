import { client } from './client';

export interface CompanyNote {
  id: string;
  user_id: string;
  company_id: string;
  content: string;
  created_at: string;
  updated_at: string;
}

export const companyNotesApi = {
  get: async (companyId: string) => {
    const response = await client.get<CompanyNote>(`/company-notes/${companyId}`);
    return response.data;
  },
  
  update: async (companyId: string, content: string) => {
    const response = await client.put<CompanyNote>(`/company-notes/${companyId}`, { content });
    return response.data;
  },
};
