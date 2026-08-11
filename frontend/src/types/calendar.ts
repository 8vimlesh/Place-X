export type CalendarEventType = 'INTERVIEW' | 'ASSESSMENT' | 'JOB_DEADLINE' | 'PREPARATION_TASK' | 'FOLLOW_UP';

export interface CalendarEvent {
  id: string;
  type: CalendarEventType;
  title: string;
  start: string;
  end?: string;
  all_day: boolean;
  entity_id: string;
  company?: string;
  job?: string;
  status?: string;
}

export interface CalendarResponse {
  events: CalendarEvent[];
}
