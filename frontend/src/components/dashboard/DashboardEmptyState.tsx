import { Target, Search, FileText, UserPlus } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function DashboardEmptyState() {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8 md:p-12 text-center max-w-4xl mx-auto my-8">
      <div className="w-20 h-20 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-6">
        <Target className="w-10 h-10 text-blue-600" />
      </div>
      <h2 className="text-3xl font-bold text-gray-900 mb-4">Welcome to Place X</h2>
      <p className="text-lg text-gray-600 max-w-2xl mx-auto mb-10">
        Your placement command center is ready. Start tracking your applications, preparing for interviews, and managing your career journey here.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 text-left">
        <div className="bg-gray-50 rounded-xl p-6 border border-gray-100 hover:shadow-md transition-shadow">
          <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center mb-4">
            <UserPlus className="w-5 h-5 text-indigo-600" />
          </div>
          <h3 className="font-semibold text-gray-900 mb-2">1. Setup Profile</h3>
          <p className="text-sm text-gray-600 mb-4">Add your skills to get personalized insights.</p>
          <Link to="/preparation" className="text-sm font-medium text-indigo-600 hover:text-indigo-700">Get Started &rarr;</Link>
        </div>

        <div className="bg-gray-50 rounded-xl p-6 border border-gray-100 hover:shadow-md transition-shadow">
          <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
            <Search className="w-5 h-5 text-blue-600" />
          </div>
          <h3 className="font-semibold text-gray-900 mb-2">2. Find Jobs</h3>
          <p className="text-sm text-gray-600 mb-4">Explore and save matching career opportunities.</p>
          <Link to="/jobs" className="text-sm font-medium text-blue-600 hover:text-blue-700">Explore Jobs &rarr;</Link>
        </div>

        <div className="bg-gray-50 rounded-xl p-6 border border-gray-100 hover:shadow-md transition-shadow">
          <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center mb-4">
            <FileText className="w-5 h-5 text-green-600" />
          </div>
          <h3 className="font-semibold text-gray-900 mb-2">3. Track Apps</h3>
          <p className="text-sm text-gray-600 mb-4">Log your first application to start tracking.</p>
          <Link to="/applications" className="text-sm font-medium text-green-600 hover:text-green-700">Add Application &rarr;</Link>
        </div>

        <div className="bg-gray-50 rounded-xl p-6 border border-gray-100 hover:shadow-md transition-shadow">
          <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center mb-4">
            <Target className="w-5 h-5 text-orange-600" />
          </div>
          <h3 className="font-semibold text-gray-900 mb-2">4. Prepare</h3>
          <p className="text-sm text-gray-600 mb-4">Create tasks to prepare for upcoming tests.</p>
          <Link to="/preparation" className="text-sm font-medium text-orange-600 hover:text-orange-700">Add Task &rarr;</Link>
        </div>
      </div>
    </div>
  );
}
