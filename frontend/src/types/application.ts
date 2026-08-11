import type { Company } from './company';
import type { Job } from './job';

export interface StatusHistory {
  old_status: string;
  new_status: string;
  note: string;
  changed_at: string;
}

export interface Application {
  _id: string;
  job_id: string;
  company_id: string;
  user_id: string;
  resume_id?: string;
  applied_date: string;
  status: string;
  source?: string;
  notes?: string;
  resume_url?: string;
  follow_up_at?: string | null;
  updated_at?: string;
  company?: Pick<Company, 'name' | 'logo_url'>;
  job?: Pick<Job, 'title'>;
  status_history?: StatusHistory[];
}
