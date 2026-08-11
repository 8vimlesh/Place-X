# Database Architecture

Place X utilizes **MongoDB Atlas** as its core data layer. Due to the high rate of relational aggregation (e.g. tracking applications against jobs, against companies, against specific resumes), cross-document relationships are enforced via logical `ObjectId` references managed strictly by the FastAPI repository layer.

## Core Collections

### 1. `users`
Stores student accounts and authentication data.
- **Fields:** `_id`, `email`, `password_hash`, `first_name`, `last_name`, `is_active`, `created_at`
- **Indexes:** `email` (Unique)

### 2. `companies`
Stores target organizations. 
- **Fields:** `_id`, `name`, `industry`, `website`, `size`, `created_at`
- **Indexes:** `name`

### 3. `jobs`
Stores specific opportunities at a company.
- **Fields:** `_id`, `company_id` (Ref: companies), `title`, `description`, `location`, `job_type`, `status`, `created_at`
- **Indexes:** `company_id`, `status`, `created_at`

### 4. `applications`
The central pivot collection linking a student's pursuit of a job. Forms the backbone of the Kanban tracking system.
- **Fields:** `_id`, `user_id` (Ref: users), `job_id` (Ref: jobs), `resume_id` (Ref: resumes), `status` (e.g. `Applied`, `Interviewing`, `Rejected`), `timeline` (Array of status change events), `created_at`
- **Indexes:** `user_id`, `job_id`, `status`, Compound `user_id + job_id` (Unique)

### 5. `resumes`
Stores physical and structured versions of the student's CVs.
- **Fields:** `_id`, `user_id` (Ref: users), `name`, `file_url`, `file_name`, `file_size`, `mime_type`, `is_default`, `created_at`
- **Indexes:** `user_id`, `is_default`

### 6. `interviews`
Tracks scheduled interviews linked directly to an application.
- **Fields:** `_id`, `user_id` (Ref: users), `application_id` (Ref: applications), `company_id` (Ref: companies), `job_id` (Ref: jobs), `title`, `start_time`, `end_time`, `format` (e.g. `Technical`, `HR`), `status`
- **Indexes:** `user_id`, `application_id`, `start_time`

### 7. `resume_analyses`
A specialized caching collection. Instead of triggering a costly AI ATS analysis every time a student opens a view, the results are cached here.
- **Fields:** `_id`, `user_id`, `resume_id`, `job_id`, `keyword_match_pct`, `skill_match_pct`, `structure_issues`, `recommendations`, `created_at`

### 8. `ai_usage`
Tracks daily API consumption to enforce rate limits globally across the AI sub-modules.
- **Fields:** `user_id`, `operation`, `date`, `requests`
- **Indexes:** Compound `user_id + operation + date` (Unique)

## Data Isolation Architecture
Multi-tenancy isolation is enforced exclusively at the repository layer. All `GET`, `UPDATE`, and `DELETE` queries automatically enforce `{ "user_id": current_user_id }` as an implicit filter, ensuring cross-tenant IDOR (Insecure Direct Object Reference) is mathematically impossible at the database cursor level.
