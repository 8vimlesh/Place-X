import { Link } from 'react-router-dom';
import { Sparkles, FileText, Brain, TrendingUp, History, Briefcase } from 'lucide-react';

export default function AIIntelligence() {
  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-20">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
          <Sparkles className="w-8 h-8 text-blue-600" />
          Place X Intelligence
        </h1>
        <p className="mt-2 text-lg text-gray-600 max-w-3xl">
          AI-powered insights for your placement journey. Get personalized recommendations, resume feedback, and interview preparation.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Link to="/jobs" className="bg-white border border-gray-200 rounded-xl p-6 hover:shadow-md transition-shadow group relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-blue-50 rounded-bl-full -z-10 group-hover:scale-110 transition-transform"></div>
          <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-lg flex items-center justify-center mb-4">
            <Briefcase className="w-6 h-6" />
          </div>
          <h3 className="text-xl font-bold text-gray-900 mb-2">Job Analysis</h3>
          <p className="text-gray-600 mb-4">Analyze a job against your profile to find skill gaps and eligibility.</p>
          <span className="text-sm font-medium text-blue-600 group-hover:text-blue-700 flex items-center">
            Go to Jobs →
          </span>
        </Link>

        <Link to="/documents" className="bg-white border border-gray-200 rounded-xl p-6 hover:shadow-md transition-shadow group relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-purple-50 rounded-bl-full -z-10 group-hover:scale-110 transition-transform"></div>
          <div className="w-12 h-12 bg-purple-100 text-purple-600 rounded-lg flex items-center justify-center mb-4">
            <FileText className="w-6 h-6" />
          </div>
          <h3 className="text-xl font-bold text-gray-900 mb-2">Resume Match</h3>
          <p className="text-gray-600 mb-4">Compare your resume with a specific job description and get improvement suggestions.</p>
          <span className="text-sm font-medium text-purple-600 group-hover:text-purple-700 flex items-center">
            Go to Resumes →
          </span>
        </Link>

        <Link to="/interviews" className="bg-white border border-gray-200 rounded-xl p-6 hover:shadow-md transition-shadow group relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-50 rounded-bl-full -z-10 group-hover:scale-110 transition-transform"></div>
          <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-lg flex items-center justify-center mb-4">
            <Brain className="w-6 h-6" />
          </div>
          <h3 className="text-xl font-bold text-gray-900 mb-2">Interview Preparation</h3>
          <p className="text-gray-600 mb-4">Generate customized technical and behavioral questions for upcoming interviews.</p>
          <span className="text-sm font-medium text-emerald-600 group-hover:text-emerald-700 flex items-center">
            Go to Interviews →
          </span>
        </Link>

        <Link to="/ai/career-insights" className="bg-white border border-gray-200 rounded-xl p-6 hover:shadow-md transition-shadow group relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-orange-50 rounded-bl-full -z-10 group-hover:scale-110 transition-transform"></div>
          <div className="w-12 h-12 bg-orange-100 text-orange-600 rounded-lg flex items-center justify-center mb-4">
            <TrendingUp className="w-6 h-6" />
          </div>
          <h3 className="text-xl font-bold text-gray-900 mb-2">Career Insights</h3>
          <p className="text-gray-600 mb-4">Understand your placement patterns and conversion rates across applications.</p>
          <span className="text-sm font-medium text-orange-600 group-hover:text-orange-700 flex items-center">
            View Insights →
          </span>
        </Link>
      </div>

      <div className="mt-8">
        <Link to="/ai/history" className="inline-flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-gray-900 transition-colors bg-white px-4 py-2 rounded-lg border border-gray-200 shadow-sm">
          <History className="w-4 h-4" /> View AI Activity History
        </Link>
      </div>
    </div>
  );
}
