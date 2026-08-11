import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import AppLayout from './layouts/AppLayout';
import Dashboard from './pages/Dashboard';
import Login from './pages/Login';
import Register from './pages/Register';
import { ProtectedRoute } from './components/ProtectedRoute';
import { PublicRoute } from './components/PublicRoute';

// Mock pages for now (until we update them)
import Companies from './pages/Companies';
import Jobs from './pages/Jobs';
import Applications from './pages/Applications';
import CompanyProfile from './pages/CompanyProfile';
import JobProfile from './pages/JobProfile';
import ApplicationProfile from './pages/ApplicationProfile';
import Assessments from './pages/Assessments';
import AssessmentDetail from './pages/AssessmentDetail';
import Interviews from './pages/Interviews';
import InterviewDetail from './pages/InterviewDetail';
import Preparation from './pages/Preparation';
import Resumes from './pages/Resumes';
import ResumeDetails from './pages/ResumeDetails';
import ResumeBuilder from './pages/ResumeBuilder';
import ResumeHistory from './pages/ResumeHistory';
import Analytics from './pages/Analytics';
import AIIntelligence from './pages/AIIntelligence';
import AICareerInsights from './pages/AICareerInsights';
import AIHistory from './pages/AIHistory';
import NotificationsPage from './pages/NotificationsPage';
import NotificationPreferencesPage from './pages/NotificationPreferencesPage';
import { CalendarPage } from './pages/CalendarPage';
import SavedJobs from './pages/SavedJobs';
import JobPreferences from './pages/JobPreferences';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Routes */}
        <Route element={<PublicRoute />}>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
        </Route>

        {/* Protected Routes */}
        <Route element={<ProtectedRoute />}>
          <Route element={<AppLayout />}>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="companies" element={<Companies />} />
            <Route path="companies/:companyId" element={<CompanyProfile />} />
            <Route path="jobs" element={<Jobs />} />
            <Route path="jobs/saved" element={<SavedJobs />} />
            <Route path="jobs/:jobId" element={<JobProfile />} />
            <Route path="applications" element={<Applications />} />
            <Route path="applications/:applicationId" element={<ApplicationProfile />} />
            <Route path="assessments" element={<Assessments />} />
            <Route path="assessments/:assessmentId" element={<AssessmentDetail />} />
            <Route path="interviews" element={<Interviews />} />
            <Route path="interviews/:interviewId" element={<InterviewDetail />} />
            <Route path="preparation/*" element={<Preparation />} />
            <Route path="resumes" element={<Resumes />} />
            <Route path="resumes/new" element={<ResumeBuilder />} />
            <Route path="resumes/:resumeId" element={<ResumeDetails />} />
            <Route path="resumes/:resumeId/edit" element={<ResumeBuilder />} />
            <Route path="resumes/:resumeId/history" element={<ResumeHistory />} />
            <Route path="analytics" element={<Analytics />} />
            <Route path="ai" element={<AIIntelligence />} />
            <Route path="ai/career-insights" element={<AICareerInsights />} />
            <Route path="ai/history" element={<AIHistory />} />
            <Route path="notifications" element={<NotificationsPage />} />
            <Route path="settings/notifications" element={<NotificationPreferencesPage />} />
            <Route path="settings/job-preferences" element={<JobPreferences />} />
            <Route path="calendar" element={<CalendarPage />} />
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
