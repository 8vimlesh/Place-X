import apiClient from './client';

export interface ResumeContact {
  email?: string;
  phone?: string;
  linkedin?: string;
  github?: string;
  portfolio?: string;
  location?: string;
}

export interface ResumeEducation {
  institution: string;
  degree: string;
  field_of_study?: string;
  start_date?: string;
  end_date?: string;
  gpa?: string;
  description?: string;
  is_hidden?: boolean;
}

export interface ResumeExperience {
  company: string;
  title: string;
  location?: string;
  start_date?: string;
  end_date?: string;
  is_current?: boolean;
  description?: string;
  is_hidden?: boolean;
}

export interface ResumeProject {
  name: string;
  description?: string;
  technologies?: string[];
  link?: string;
  start_date?: string;
  end_date?: string;
  is_hidden?: boolean;
}

export interface ResumeCertification {
  name: string;
  issuer: string;
  date?: string;
  link?: string;
  is_hidden?: boolean;
}

export interface Resume {
  _id: string;
  name: string;
  target_role?: string;
  summary?: string;
  contact?: ResumeContact;
  education?: ResumeEducation[];
  experience?: ResumeExperience[];
  projects?: ResumeProject[];
  skills?: string[];
  certifications?: ResumeCertification[];
  achievements?: string[];
  activities?: string[];
  file_url?: string;
  file_name?: string;
  file_size?: number;
  mime_type?: string;
  version: number;
  parent_id?: string;
  is_default: boolean;
  is_archived: boolean;
  created_at: string;
  updated_at: string;
  usage_count?: number;
}

export interface ResumeUsage {
  company_name: string;
  job_title: string;
  applied_date: string;
  status: string;
}

export const resumesApi = {
  list: async () => {
    const { data } = await apiClient.get<Resume[]>('/resumes');
    return data;
  },

  get: async (id: string) => {
    const { data } = await apiClient.get<Resume>(`/resumes/${id}`);
    return data;
  },

  createStructured: async (resume: Partial<Resume>) => {
    const { data } = await apiClient.post<Resume>('/resumes/structured', resume);
    return data;
  },

  updateStructured: async (id: string, resume: Partial<Resume>) => {
    const { data } = await apiClient.put<Resume>(`/resumes/${id}`, resume);
    return data;
  },

  upload: async (file: File, name: string) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('name', name);
    
    const { data } = await apiClient.post<Resume>('/resumes', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return data;
  },

  delete: async (id: string) => {
    const { data } = await apiClient.delete<{success: boolean, action: string, message: string}>(`/resumes/${id}`);
    return data;
  },

  setDefault: async (id: string) => {
    const { data } = await apiClient.patch<{success: boolean}>(`/resumes/${id}/default`);
    return data;
  },

  getUsage: async (id: string) => {
    const { data } = await apiClient.get<ResumeUsage[]>(`/resumes/${id}/usage`);
    return data;
  },

  getHistory: async (id: string) => {
    const { data } = await apiClient.get<Resume[]>(`/resumes/${id}/history`);
    return data;
  }
};
