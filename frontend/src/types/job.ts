import type { Company } from './company';

export interface Job {
  _id: string;
  title: string;
  company_id: string;
  company?: Pick<Company, 'name' | 'logo_url'>;
  job_code?: string;
  department?: string;
  job_type: string;
  work_mode: string;
  location?: string[];
  description?: string;
  application_url?: string;
  external_url?: string;
  ctc?: string;
  stipend?: string;
  minimum_cgpa?: number;
  graduation_year?: number[];
  eligible_branches?: string[];
  eligibility_criteria?: string;
  application_deadline?: string;
  skills?: string[];
}
