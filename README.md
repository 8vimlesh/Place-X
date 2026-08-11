# Place X

Student Placement & Job Application Management Platform

[Live Demo] | [GitHub] | [Documentation](docs/USER_GUIDE.md)

---

## 💡 Project Overview
Place X is a centralized student placement management platform for discovering jobs, evaluating eligibility, managing applications, preparing for interviews, and optimizing resumes with ATS and AI-powered intelligence.

## 🚨 The Problem
Students preparing for placements often manage:
- Job opportunities and company information
- Eligibility criteria
- Applications and statuses
- Resumes
- Interviews, preparation, and deadlines

...across multiple disconnected platforms, spreadsheets, notes, and documents. This fragmentation makes it difficult to understand:
- *What have I applied to?*
- *Which companies shortlisted me?*
- *Which resume should I use?*
- *What should I prepare next?*

Place X centralizes this chaotic workflow.

## 🛠️ The Solution
**Discover -> Evaluate -> Prepare -> Apply -> Track -> Optimize -> Analyze**

Place X is a single unified workspace built specifically for the student's placement journey, moving away from decentralized tools into an integrated, end-to-end pipeline.

---

## ✨ Core Features
- ✓ Student Profile
- ✓ Company Management
- ✓ Job Discovery
- ✓ Search & Filtering
- ✓ Eligibility Analysis
- ✓ Skill Matching
- ✓ Saved Jobs
- ✓ Application Tracking
- ✓ Application Kanban
- ✓ Application Timeline
- ✓ Assessment Tracking
- ✓ Interview Management
- ✓ Preparation Tasks
- ✓ Calendar
- ✓ Notifications
- ✓ Placement Analytics
- ✓ AI Job Intelligence
- ✓ AI Resume Intelligence
- ✓ Resume Management
- ✓ Resume Versioning
- ✓ ATS Analysis
- ✓ Resume ↔ Job Matching

---

## 🤖 AI-Powered Intelligence

Place X integrates an advanced analytical layer powered by generative AI (Google Gemini):
- Job Intelligence
- Resume Analysis
- Resume ↔ Job Matching
- Interview Preparation
- Career Insights

> **Important:** The AI acts strictly as an assistance and analysis layer. Place X does **not** guarantee job selection, ATS bypass success, interview success, or placement probability.

### ATS Explanation
Place X provides an **ATS-oriented resume analysis** based on factors such as:
- Keyword relevance
- Skill alignment
- Resume structure
- Job requirements
- Content quality

> The ATS score is an analytical estimate and does not represent the exact algorithmic scoring system of any particular employer's proprietary ATS (e.g., Workday, Greenhouse).

---

## 💻 Technology Stack

**Frontend**
- React
- TypeScript
- Vite
- Tailwind CSS

**Backend**
- Python
- FastAPI

**Database**
- MongoDB Atlas

**Server State**
- TanStack Query

**AI**
- Google GenAI SDK (Gemini)

**Deployment**
- Vercel (Frontend)
- Render (Backend)

---

## 🏗️ Architecture

```text
                  PLACE X
                     │
              React Frontend
                     │
              TanStack Query
                     │
                  REST API
                     │
                 FastAPI
                     │
       ┌─────────────┼─────────────┐
       │             │             │
    Services       AI Layer     Auth Layer
       │             │             │
       └─────────────┼─────────────┘
                     │
                MongoDB Atlas
```

---

## 🗄️ Database Architecture

The application relies on a highly relational NoSQL structure utilizing these core collections:
- `users`: Core authentication and student profiles.
- `companies`: Targeted organizations.
- `jobs`: Specific opportunities linked to companies.
- `applications`: The pivot tracking collection forming the Kanban board.
- `assessments` & `interviews`: Timeline events linked to specific applications.
- `preparation_tasks`: Action items for incoming interviews.
- `resumes`: Vaulted student CVs and documents.
- `resume_analyses`: Cached AI analysis results.
- `notifications` & `calendar_events`: General timeline alerts.

---

## 📁 Project Structure

```text
place-x/
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── hooks/
│   │   └── services/
│   ├── package.json
│   └── vercel.json
│
├── backend/
│   ├── app/
│   │   ├── api/
│   │   ├── models/
│   │   ├── schemas/
│   │   ├── services/
│   │   └── core/
│   ├── requirements.txt
│   └── render.yaml
│
├── docs/
│   ├── ARCHITECTURE.md
│   ├── API.md
│   ├── DATABASE.md
│   ├── DEPLOYMENT.md
│   ├── USER_GUIDE.md
│   ├── FUTURE_SCOPE.md
│   └── LIMITATIONS.md
│
├── PORTFOLIO.md
├── README.md
├── CHANGELOG.md
├── LICENSE
└── .env.example
```

---

## 📸 Screenshots

*(Ensure images are placed in a `/screenshots` directory before deploying to GitHub)*

### Dashboard
[Screenshot: High-level analytics and placement pipeline velocity]

### Job Discovery & Eligibility
[Screenshot: Job board displaying matching skills and contextual eligibility scores]

### Application Tracking
[Screenshot: Interactive drag-and-drop Kanban board]

### Resume & ATS
[Screenshot: Resume vault alongside ATS keyword analysis and structural recommendations]

### Analytics
[Screenshot: Deep-dive conversion metrics for the application funnel]

---

## 🎬 Demo Workflow

A 5-minute guided demonstration of the platform follows this specific narrative sequence:
1. **Login:** Enter the workspace.
2. **Dashboard:** Review overall pipeline health.
3. **Student Profile:** Establish the baseline skill stack.
4. **Job Discovery:** Find a targeted role (e.g., Data Analyst).
5. **Eligibility:** System automatically highlights missing core skills.
6. **Resume:** User selects a CV from the vault.
7. **ATS Analysis:** AI flags missing keywords and suggests STAR-method rewrites.
8. **Application:** User clicks "Apply" and tracks it.
9. **Kanban Tracking:** Move the application card to 'Interviewing'.
10. **Interview & Preparation:** The Copilot generates company-specific mock questions.
11. **Analytics:** Final review of how this activity impacted overall placement velocity.

---

## ⚠️ Limitations

- **Human Verification Required:** AI recommendations (resume improvements, mock interviews) are probabilistic and require human validation.
- **ATS Estimation:** The ATS analysis is a heuristic estimate, not a 1:1 replica of enterprise systems.
- **No External Sync:** External job synchronization and automated recruiter communication are not part of the MVP. The platform does not natively guarantee interview or placement outcomes.

---

## 🚀 Future Scope
*The following modules are documented strictly as future ideas and are Not Included in v1.0:*

- College Placement Portal
- Recruiter Portal
- Offer Management
- Email Integration
- External Job APIs
- Coding Assessment Platform
- Mobile Application
- Advanced Career Intelligence

---

## 📄 License

This project is open-sourced under the [MIT License](LICENSE).
