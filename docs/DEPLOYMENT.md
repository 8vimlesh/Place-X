# Place X - Production Deployment Guide

This document outlines the deployment strategy for the Place X application, utilizing a decoupled architecture:
- **Frontend:** Vercel
- **Backend:** Render
- **Database:** MongoDB Atlas

The application is completely feature-frozen at **STEP 18**. Do not attempt to add new modules or architecture outside this defined scope.

---

## 1. Prerequisites
- **MongoDB Atlas** account and a dedicated production cluster.
- **Render** account linked to the backend repository.
- **Vercel** account linked to the frontend repository.
- A **Gemini API Key** provisioned for production usage.

---

## 2. MongoDB Atlas Configuration
1. **Cluster Creation:** Spin up a dedicated M0 or greater production cluster on MongoDB Atlas. Do not mix with the development cluster.
2. **Network Access:** Under *Security > Network Access*, explicitly whitelist the static IP of your Render deployment. (Only use `0.0.0.0/0` if Render's egress IPs are totally dynamic and VPC peering is unavailable).
3. **Database User:** Create a specific `placex-prod-user` with read/write access limited to the `place_x` database only. Do not use the `atlas-admin` account.
4. **Initialization:** Run the index setup script to guarantee query performance.
   ```bash
   cd backend
   python scripts/setup_indexes.py
   ```

---

## 3. Backend Deployment (Render)
1. **Connect Repository:** In the Render Dashboard, create a new **Web Service** and point it to the root of the repository, selecting the `backend/` directory if configured as a monorepo, or simply load the `backend/render.yaml` Blueprint.
2. **Configuration details:**
   - **Environment:** Python 3.11
   - **Build Command:** `pip install -r requirements.txt`
   - **Start Command:** `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
3. **Environment Variables:** Provide these securely via the dashboard:
   - `MONGODB_URI` (Atlas connection string with credentials)
   - `MONGODB_DATABASE` (e.g. `place_x`)
   - `SECRET_KEY` (Generate a strong 32+ byte string)
   - `ALGORITHM` (`HS256`)
   - `GEMINI_API_KEY` (Production key)
   - `FRONTEND_URLS` (The exact HTTPS URL of the deployed Vercel frontend, e.g., `https://placex-app.vercel.app`)

---

## 4. Frontend Deployment (Vercel)
1. **Connect Repository:** Import the frontend repository into Vercel.
2. **Build Configuration:**
   - **Framework Preset:** Vite
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
3. **Environment Variables:**
   - `VITE_API_URL` (Set to the HTTPS URL of the deployed Render backend, e.g., `https://placex-api.onrender.com/api/v1`)
4. **SPA Routing:** Ensure the `vercel.json` file is present in the frontend root to prevent `404` errors on sub-routes.

---

## 5. Security Validation
Before sending live traffic, verify:
- [ ] No `http://` URLs are present in production (all must be `https://`).
- [ ] Attempting to access the backend API from `localhost` fails (CORS rejection).
- [ ] The `GET /health` endpoint returns a `200 OK` without leaking credentials.
- [ ] The production database contains the standard `unique` indexes.

---

## 6. Rollback Procedure
If a critical failure occurs during deployment:
1. Revert the commit in your `main` branch to the previously known stable hash.
2. Monitor Vercel and Render for automatic downgrade completion.
3. If database schemas were altered, restore from the most recent automatic MongoDB Atlas snapshot. 
*(Note: As the scope is frozen at Step 18, schema alterations should not occur).*
