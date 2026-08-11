export interface Company {
  _id: string;
  name: string;
  industry: string;
  company_type: string;
  logo_url?: string;
  locations?: string[];
  website?: string;
  linkedin?: string;
  description?: string;
  job_count?: number;
}
