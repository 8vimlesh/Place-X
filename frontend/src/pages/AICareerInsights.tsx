import { useCareerInsights } from '../hooks/useAI';
import { Loader2, TrendingUp, AlertTriangle } from 'lucide-react';

export default function AICareerInsights() {
  const { data, isLoading, error } = useCareerInsights();

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin text-orange-500" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="bg-red-50 text-red-600 p-6 rounded-lg text-center border border-red-100">
        <AlertTriangle className="w-8 h-8 mx-auto mb-2 text-red-500" />
        <p>Failed to load career insights. Please try again later.</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 text-center relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-orange-100 to-transparent rounded-full -translate-y-1/2 translate-x-1/3 blur-3xl opacity-50"></div>
        <TrendingUp className="w-12 h-12 text-orange-500 mx-auto mb-4" />
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Your Placement Patterns</h1>
        <p className="text-gray-500">Based on your historical application data</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-2">Strongest Role</h3>
          <p className="text-2xl font-bold text-blue-600">{data.strongest_role}</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-2">Strongest Source</h3>
          <p className="text-2xl font-bold text-emerald-600">{data.strongest_source}</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-2">Common Skill Gaps</h3>
          <div className="flex flex-wrap gap-2 mt-2">
            {data.common_skill_gaps.map((g, i) => (
              <span key={i} className="px-3 py-1 bg-red-50 text-red-600 rounded-full text-sm font-medium border border-red-100">{g}</span>
            ))}
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-2">Interview Conversion</h3>
          <p className="text-lg text-gray-800 font-medium">{data.interview_conversion}</p>
        </div>
      </div>

      <div className="bg-orange-50 rounded-xl border border-orange-100 p-8">
        <h3 className="text-lg font-bold text-orange-900 mb-4 flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-orange-600" /> Recommended Focus
        </h3>
        <p className="text-orange-800 leading-relaxed font-medium">
          {data.recommended_focus}
        </p>
      </div>
      
      <p className="text-xs text-center text-gray-400 italic">
        Metrics are derived from your Place X analytics.
      </p>
    </div>
  );
}
