# Limitations

Place X (v1.0.0) is a Minimum Viable Product (MVP) designed for student placement preparation. It is essential to understand the architectural and functional boundaries of the current release.

## 1. AI & ATS Limitations
Place X leverages Google GenAI to simulate Applicant Tracking System (ATS) parsing and scoring. 
- **Analytical Estimates:** The ATS score generated is a heuristic estimate based on keyword mapping and structural integrity. **It does not represent the exact algorithmic scoring system of any specific employer's proprietary ATS (e.g., Workday, Greenhouse, Taleo).**
- **Human Verification Required:** AI-generated resume improvements, interview preparation plans, and career insights are probabilistic. They require human review and judgment before being utilized in professional settings. 
- **No Outcomes Guarantee:** High ATS scores or completed preparation plans on the platform do not guarantee interview selection or job placement.

## 2. Platform Connectivity
- **No Direct Job Submission:** Place X is an *aggregator and tracker*. It does not submit applications directly to companies. Students must apply via the external portal and manually log the submission in Place X.
- **External Synchronization:** The platform does not synchronize status updates directly from employer portals or user email inboxes. The Kanban board requires manual state transitions by the student.

## 3. Scale & Infrastructure
- **PDF Extraction:** The resume parsing engine is optimized for standard, single-column text-based PDFs. Highly stylized, multi-column graphic resumes may result in degraded extraction accuracy, leading to skewed ATS analysis results.
- **Rate Limiting:** AI endpoints are strictly rate-limited (20 requests/minute) to prevent API cost overruns. High-frequency bulk operations are not supported in the current architecture.
