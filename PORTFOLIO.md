# Portfolio & Presentation Materials

## 1. Resume Project Entry

**Place X – Student Placement Management Platform**
*React, TypeScript, FastAPI, MongoDB Atlas, Google GenAI*
- Engineered a centralized full-stack placement tracker utilized to organize job discovery, application timelines, and automated interview scheduling into a single Kanban workflow.
- Architected a decoupled REST API with FastAPI and MongoDB Motor async drivers, enforcing strict data isolation via IDOR-resistant repository layers and caching AI queries to reduce external latency.
- Integrated Google Gemini 2.5 Flash to construct a deterministic Applicant Tracking System (ATS) simulator, calculating keyword density and structural heuristics to generate actionable resume improvements.
- Built a type-safe React SPA with TanStack Query for synchronized server-state mutation, deployed via a Render + Vercel multi-cloud CI/CD pipeline secured with JWT OAuth2 authentication and SlowAPI rate-limiting.

---

## 2. Portfolio Project Description

**Place X** is a centralized student placement management platform designed to solve the chaos of the modern university job hunt. Students preparing for placements often juggle spreadsheets, disparate job boards, PDF resumes, and email chains. This fragmentation makes it nearly impossible to understand application velocity, identify missing skills, or prepare efficiently for incoming interviews. 

Place X unifies this journey. I built it to seamlessly connect job discovery, application tracking, preparation, and resume optimization into a single student-focused workflow. 

**Key Engineering Decisions:**
- **Decoupled Stack:** Chosen for maximum scalability. React + TypeScript + Vite ensures a highly responsive, type-safe client, while Python (FastAPI) natively handles the complex AI integration and data parsing logic.
- **Server State Management:** By leveraging TanStack Query, the frontend completely eliminates Redux boilerplate, ensuring UI states (like dragging a Kanban card) optimistically update while seamlessly synchronizing with the MongoDB backend.
- **AI as a Utility, Not a Black Box:** Instead of letting the LLM hallucinate unstructured text, I utilized strict Pydantic schemas on the backend to force the Google GenAI SDK to return deterministic JSON, powering the objective ATS scoring system and resume bullet improvements.

[Live Demo] | [GitHub]

---

## 3. Demo Narrative & Script (5–7 Minutes)

**Narrative:** A student is preparing for placements. They discover a Data Analyst opportunity. Place X checks eligibility and skill alignment. The student creates/selects a resume. Place X analyzes the resume against the job. The student sees ATS-oriented improvements. They apply for the position. The application is tracked through the placement dashboard. An interview is added and preparation is organized. Finally, the student can see their overall placement progress through analytics.

**Demo Sequence:**
1. **Login & Dashboard (1 min):** "Welcome to Place X. Upon logging in, the student lands on the main dashboard, providing an immediate birds-eye view of their placement velocity."
2. **Student Profile (30 sec):** "Here in the profile, the student defines their core skill stack, which powers our matching engine."
3. **Job Discovery & Eligibility (1 min):** "Moving to Job Discovery, they find a Data Analyst role. The system instantly calculates an eligibility score by cross-referencing the job description with their profile."
4. **Resume Vault & ATS Analysis (1.5 min):** "The student selects their default resume and triggers the ATS Analysis. Our backend Gemini integration parses the PDF, maps missing keywords, and flags structural issues, allowing the student to optimize their CV before applying."
5. **Application Tracking (1 min):** "Once applied, the application enters the Kanban board. As the hiring process evolves, the student simply drags the card to the 'Interviewing' stage."
6. **Interview Preparation (1 min):** "Logging the interview unlocks the Preparation module. Place X generates tailored behavioral and technical questions based specifically on the target company and role."
7. **Analytics (30 sec):** "Finally, the analytics page aggregates this entire journey, helping the student identify if their bottleneck lies in resume screening or final-round conversions."

---

## 4. Project Presentation Structure

- **Slide 1 — Place X:** Title, Tagline, and Logo.
- **Slide 2 — Problem Statement:** The chaos of fragmented job hunts.
- **Slide 3 — Existing Problems:** Spreadsheets, lost deadlines, generic resumes.
- **Slide 4 — Proposed Solution:** A centralized placement workflow.
- **Slide 5 — Objectives:** Track, Optimize, Analyze.
- **Slide 6 — Key Features:** Kanban, ATS, Career Copilot.
- **Slide 7 — System Architecture:** High-level React/FastAPI diagram.
- **Slide 8 — Technology Stack:** Logos (React, Vite, Python, Mongo).
- **Slide 9 — Database Architecture:** Core collections and relationships.
- **Slide 10 — AI/ATS Architecture:** Prompt engineering and deterministic output.
- **Slide 11 — Application Workflow:** The Student Journey flowchart.
- **Slide 12 — Screenshots:** Core UI highlight.
- **Slide 13 — Results:** Platform speed, integration success.
- **Slide 14 — Limitations:** ATS estimation boundaries and human-in-the-loop requirements.
- **Slide 15 — Future Scope:** Recruiter portals, WebRTC mock interviews.
- **Slide 16 — Conclusion:** Final summary and QA.
