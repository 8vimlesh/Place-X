# Changelog

All notable changes to the Place X project will be documented in this file.

## [v1.0.0] - 2026-08-11

### Added (MVP Core)
- **Student Profile**: Dynamic skill mapping and demographic storage.
- **Job Discovery Board**: Centralized aggregation of targeted companies and specific job opportunities.
- **Application Kanban Tracker**: Drag-and-drop pipeline interface mapping the entire recruitment lifecycle (`Applied` -> `Offer`).
- **ATS Intelligence Suite**: Google Gemini-powered PDF parsing, calculating job-to-resume keyword density and structural heuristics.
- **Resume Vault**: Immutable storage system for managing physical (`.pdf`/`.docx`) and structured resumes.
- **Career Copilot**: AI-generated interview preparation plans featuring behavioral and technical mock questions specific to an application.
- **Placement Analytics**: Dashboard visualizations displaying application velocity and pipeline conversion metrics.
- **Authentication**: Stateless OAuth2 JWT implementation with BCrypt password hashing.
- **Security Protocols**: Global `SlowAPI` rate-limiting (Auth: 5/min, AI: 20/min) and comprehensive `500` error obfuscation.
- **Multi-Cloud Deployment Structure**: Production-ready configurations bridging Vercel (Frontend), Render (Backend), and MongoDB Atlas.

### Frozen
- Feature scope permanently locked at **STEP 18**. Project officially transitions to maintenance and presentation mode.
