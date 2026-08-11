import { client } from './client';

export interface DashboardGreeting {
  name: string;
}

export interface DashboardSnapshot {
  applications: number;
  shortlisted: number;
  interviews: number;
  selected: number;
  shortlist_rate: number;
  interview_rate: number;
  selection_rate: number;
}

export interface AttentionRequiredItem {
  id: string;
  type: string;
  title: string;
  company_name?: string;
  role?: string;
  due_date: string;
  message: string;
}

export interface TodayScheduleItem {
  id: string;
  type: string;
  title: string;
  company_name?: string;
  role?: string;
  start_date: string;
  end_date?: string;
  all_day: boolean;
}

export interface ActiveApplicationItem {
  id: string;
  company_name: string;
  role: string;
  status: string;
  next_activity?: string;
  updated_at: string;
}

export interface PipelineMiniView {
  Interested: number;
  Applied: number;
  Assessment: number;
  Shortlisted: number;
  Interview: number;
  Selected: number;
}

export interface UpcomingEventItem {
  id: string;
  type: string;
  title: string;
  company_name?: string;
  role?: string;
  date: string;
}

export interface PreparationProgress {
  completed_tasks: number;
  total_tasks: number;
  progress_percentage: number;
  high_priority_count: number;
  due_soon_count: number;
  overdue_count: number;
}

export interface PriorityPreparationTask {
  id: string;
  title: string;
  priority: string;
  company_name?: string;
  due_date?: string;
}

export interface SkillReadiness {
  strong_coverage: number;
  partial_coverage: number;
  missing: number;
  top_skill_gaps: string[];
}

export interface RecentActivityItem {
  id: string;
  type: string;
  title: string;
  description?: string;
  date: string;
}

export interface NotificationPreview {
  id: string;
  title: string;
  message: string;
  type: string;
  created_at: string;
  read: boolean;
}

export interface SavedJobItem {
  id: string;
  company_name: string;
  role: string;
  deadline?: string;
}

export interface RecommendedOpportunityItem {
  id: string;
  company_name: string;
  role: string;
  match_reason: string;
}

export interface DeadlineWatchItem {
  id: string;
  type: string;
  title: string;
  company_name?: string;
  date: string;
}

export interface PlacementInsight {
  title: string;
  message: string;
}

export interface DashboardOverview {
  greeting: DashboardGreeting;
  snapshot: DashboardSnapshot;
  attention_required: AttentionRequiredItem[];
  today_schedule: TodayScheduleItem[];
  active_applications: ActiveApplicationItem[];
  pipeline: PipelineMiniView;
  upcoming: UpcomingEventItem[];
  preparation: PreparationProgress;
  priority_preparation_tasks: PriorityPreparationTask[];
  skills: SkillReadiness;
  recent_activity: RecentActivityItem[];
  notifications: NotificationPreview[];
  saved_jobs: SavedJobItem[];
  opportunities: RecommendedOpportunityItem[];
  deadlines: DeadlineWatchItem[];
  insight?: PlacementInsight;
}

export const dashboardApi = {
  getOverview: async () => {
    const response = await client.get<DashboardOverview>('/dashboard/overview');
    return response.data;
  },
};
