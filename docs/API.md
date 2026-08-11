# API Overview

Place X provides a comprehensive REST API to facilitate student placement workflows. The API is versioned at `v1` and prefixes all core endpoints with `/api/v1/`.

## Authentication Flow
All secured endpoints require an `Authorization` header utilizing the `Bearer <token>` scheme. 

- `POST /api/v1/auth/register` - Creates a new user account.
- `POST /api/v1/auth/login` - OAuth2 password flow; issues a JWT valid for 30 minutes.
- `GET /api/v1/auth/me` - Validates the token and retrieves the current user profile.

*(Note: Authentication routes are strictly rate-limited at 5 requests/minute).*

## Core Endpoints
### Jobs & Companies
- `GET /api/v1/jobs` - Paginated job listings with filtering capabilities (status, title, company).
- `GET /api/v1/jobs/{job_id}` - Detailed job retrieval.
- `GET /api/v1/companies` - List of companies targeted by the student.

### Applications
- `POST /api/v1/applications` - Initialize a new application tracking record.
- `PATCH /api/v1/applications/{app_id}/status` - Move an application along the Kanban board (e.g., `Applied` -> `Interviewing`).

### Resume & File Management
- `POST /api/v1/resumes` - (`multipart/form-data`) Upload a physical document (`.pdf`, `.docx`). Restricted to 5MB.
- `GET /api/v1/resumes` - Retrieve the user's resume vault.

### AI Intelligence
*(Note: AI endpoints are rate-limited to 20 requests/minute to prevent platform abuse).*
- `POST /api/v1/ai/ats-analysis` - Triggers the Gemini LLM and deterministic ATS scorer to calculate keyword overlap, structural integrity, and readability heuristics between a specific Job and Resume.
- `POST /api/v1/ai/interview-prep/{interview_id}` - Generates behavioral, technical, and situational mock questions tailored to the company and role profile.
- `POST /api/v1/ai/improve-resume-bullet` - Rewrites a specific resume bullet point focusing on STAR (Situation, Task, Action, Result) methodology.

## Swagger UI
For interactive API exploration, schema definitions, and direct execution, navigate to `/docs` on the active backend server.
