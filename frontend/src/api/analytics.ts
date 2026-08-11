import apiClient from './client';

export interface AnalyticsOverview {
  summary: {
    total_applications: number;
    active_applications: number;
    shortlisted: number;
    interviews: number;
    selected: number;
    rejected: number;
    success_rate: number | null;
    interview_conversion: number | null;
    selection_rate: number | null;
  };
  funnel: {
    applications: number;
    assessments: number;
    shortlisted: number;
    interviews: number;
    selected: number;
  };
  status_distribution: { name: string; value: number }[];
  application_trend: { month: string; applications: number; shortlisted: number; interviews: number; selected: number }[];
  company_performance: { _id: string; applications: number; shortlisted: number; interviews: number; selected: number }[];
  role_performance: { _id: string; applications: number; shortlisted: number; interviews: number; selected: number }[];
  source_performance: { _id: string; applications: number; shortlisted: number; interviews: number; selected: number }[];
  job_type_performance: { _id: string; applications: number; shortlisted: number; interviews: number; selected: number }[];
  work_mode_performance: { _id: string; applications: number; shortlisted: number; interviews: number; selected: number }[];
  preparation: {
    total_tasks: number;
    completed: number;
    overdue: number;
    completion_rate: number;
  };
  skill_gaps: {
    _id: string;
    required_count: number;
    missing_count: number;
  }[];
  resume_usage: {
    _id: string;
    resume_name: string;
    applications: number;
    shortlisted: number;
    interviews: number;
    selected: number;
  }[];
  pipeline_health: {
    active_applications: number;
    overdue_preparation: number;
  };
}

export interface AnalyticsParams {
  range?: string;
  company_id?: string;
  source?: string;
}

export const analyticsApi = {
  getOverview: async (params?: AnalyticsParams) => {
    const { data } = await apiClient.get<AnalyticsOverview>('/analytics/overview', { params });
    return data;
  },
  
  getExportUrl: (range: string = '6m') => {
    return `${apiClient.defaults.baseURL}/analytics/export?range=${range}`;
  }
};
