import apiClient from './client';

export interface Document {
  _id: string;
  name: string;
  document_type: string;
  application_id?: string;
  company_id?: string;
  job_id?: string;
  file_url: string;
  file_name: string;
  file_size: number;
  mime_type: string;
  created_at: string;
  updated_at: string;
  
  // Hydrated
  application?: { status: string };
  company?: { name: string };
  job?: { title: string };
}

export interface DocumentStats {
  total: number;
  resumes: number;
  certificates: number;
  job_descriptions: number;
  other: number;
}

export interface DocumentListParams {
  type?: string;
  application_id?: string;
  company_id?: string;
  job_id?: string;
  search?: string;
  page?: number;
  limit?: number;
}

export const documentsApi = {
  list: async (params?: DocumentListParams) => {
    const { data } = await apiClient.get<{data: Document[], pagination: any}>('/documents', { params });
    return data;
  },

  get: async (id: string) => {
    const { data } = await apiClient.get<Document>(`/documents/${id}`);
    return data;
  },

  upload: async (file: File, name: string, document_type: string, application_id?: string, company_id?: string, job_id?: string) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('name', name);
    formData.append('document_type', document_type);
    
    if (application_id) formData.append('application_id', application_id);
    if (company_id) formData.append('company_id', company_id);
    if (job_id) formData.append('job_id', job_id);
    
    const { data } = await apiClient.post<Document>('/documents', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return data;
  },

  delete: async (id: string) => {
    await apiClient.delete(`/documents/${id}`);
  },

  getStats: async () => {
    const { data } = await apiClient.get<DocumentStats>('/documents/stats');
    return data;
  },
  
  getDownloadUrl: (id: string) => {
    // This assumes the frontend knows the base URL, but we should probably just return a pre-signed or proxied download
    return `${apiClient.defaults.baseURL}/documents/${id}/download`;
  }
};
