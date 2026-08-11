export type NotificationType = 
  | 'INTERVIEW_UPCOMING'
  | 'INTERVIEW_TODAY'
  | 'ASSESSMENT_UPCOMING'
  | 'ASSESSMENT_DUE'
  | 'JOB_DEADLINE'
  | 'PREPARATION_DUE'
  | 'PREPARATION_OVERDUE'
  | 'APPLICATION_STATUS_CHANGED'
  | 'FOLLOW_UP_DUE'
  | 'SYSTEM';

export type NotificationPriority = 'LOW' | 'NORMAL' | 'HIGH' | 'URGENT';

export interface Notification {
  _id: string;
  user_id: string;
  type: NotificationType;
  title: string;
  message: string;
  priority: NotificationPriority;
  entity_type?: string;
  entity_id?: string;
  is_read: boolean;
  read_at?: string;
  expires_at?: string;
  reminder_key?: string;
  metadata?: Record<string, any>;
  created_at: string;
}

export interface NotificationPaginatedResponse {
  data: Notification[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

export interface NotificationPreferences {
  _id: string;
  user_id: string;
  interview_reminders: boolean;
  assessment_reminders: boolean;
  job_deadline_reminders: boolean;
  preparation_reminders: boolean;
  status_change_notifications: boolean;
  follow_up_reminders: boolean;
  in_app_enabled: boolean;
  email_enabled: boolean;
  created_at: string;
  updated_at: string;
}

export type NotificationPreferencesUpdate = Partial<
  Omit<NotificationPreferences, '_id' | 'user_id' | 'created_at' | 'updated_at'>
>;
