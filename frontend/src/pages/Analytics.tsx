import { useState } from 'react';
import { Download, Loader2 } from 'lucide-react';
import { useAnalyticsOverview } from '../hooks/useAnalytics';
import { analyticsApi } from '../api/analytics';

import AnalyticsSummary from '../components/analytics/AnalyticsSummary';
import ApplicationFunnel from '../components/analytics/ApplicationFunnel';
import ApplicationStatusChart from '../components/analytics/ApplicationStatusChart';
import ApplicationTrendChart from '../components/analytics/ApplicationTrendChart';
import InsightsCard from '../components/analytics/InsightsCard';
import PerformanceTable from '../components/analytics/PerformanceTable';
import SkillGapAnalytics from '../components/analytics/SkillGapAnalytics';

export default function Analytics() {
  const [range, setRange] = useState('6m');
  const { data, isLoading, error } = useAnalyticsOverview({ range });

  const handleExport = () => {
    window.open(analyticsApi.getExportUrl(range), '_blank');
  };

  if (isLoading) {
    return (
      <div className="flex h-full items-center justify-center min-h-[400px]">
        <Loader2 className="h-10 w-10 animate-spin text-blue-600" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-12 text-center max-w-2xl mx-auto mt-12">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Error loading analytics</h2>
        <p className="text-gray-500">There was a problem generating your placement analytics.</p>
      </div>
    );
  }

  if (data.summary.total_applications === 0) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-12 text-center max-w-2xl mx-auto mt-12">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">No placement analytics yet.</h2>
        <p className="text-gray-500 mb-6">
          Once you start tracking applications, Place X will show your placement funnel,
          conversion rates, skill gaps, and progress here.
        </p>
        <a href="/jobs" className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700">
          Explore Jobs
        </a>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Placement Analytics</h1>
          <p className="mt-1 text-sm text-gray-500">
            Understand your placement progress and identify where to improve.
          </p>
        </div>
        
        <div className="flex items-center space-x-3">
          <select
            value={range}
            onChange={(e) => setRange(e.target.value)}
            className="block w-40 rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
          >
            <option value="3m">Last 3 Months</option>
            <option value="6m">Last 6 Months</option>
            <option value="12m">Last 12 Months</option>
            <option value="all">All Time</option>
          </select>
          
          <button
            onClick={handleExport}
            className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            <Download className="h-4 w-4 mr-2" />
            Export CSV
          </button>
        </div>
      </div>

      <InsightsCard data={data} />
      
      <AnalyticsSummary data={data.summary} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ApplicationFunnel data={data.funnel} />
        <ApplicationStatusChart data={data.status_distribution} />
      </div>

      <ApplicationTrendChart data={data.application_trend} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <PerformanceTable 
          title="Source Performance" 
          data={data.source_performance} 
          label="Source" 
          emptyMessage="No source data available." 
        />
        <PerformanceTable 
          title="Role Performance" 
          data={data.role_performance} 
          label="Role" 
          emptyMessage="No role data available." 
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <PerformanceTable 
          title="Company Performance" 
          data={data.company_performance} 
          label="Company" 
          emptyMessage="No company data available." 
        />
        <SkillGapAnalytics data={data.skill_gaps} />
      </div>
      
      {/* Resumes */}
      {data.resume_usage && data.resume_usage.length > 0 && (
        <PerformanceTable 
          title="Resume Analytics" 
          data={data.resume_usage.map(r => ({ ...r, _id: r.resume_name }))} 
          label="Resume Version" 
        />
      )}
    </div>
  );
}
