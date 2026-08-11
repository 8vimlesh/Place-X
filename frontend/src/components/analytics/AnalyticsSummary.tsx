import { AnalyticsOverview } from '../../api/analytics';

export default function AnalyticsSummary({ data }: { data: AnalyticsOverview['summary'] }) {
  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200">
      <div className="grid grid-cols-2 lg:grid-cols-6 divide-x divide-y lg:divide-y-0 divide-gray-200">
        <div className="p-4 text-center">
          <p className="text-sm font-medium text-gray-500">Applications</p>
          <p className="mt-2 text-3xl font-bold text-gray-900">{data.total_applications}</p>
        </div>
        <div className="p-4 text-center">
          <p className="text-sm font-medium text-gray-500">Active</p>
          <p className="mt-2 text-3xl font-bold text-blue-600">{data.active_applications}</p>
        </div>
        <div className="p-4 text-center">
          <p className="text-sm font-medium text-gray-500">Shortlisted</p>
          <p className="mt-2 text-3xl font-bold text-purple-600">{data.shortlisted}</p>
        </div>
        <div className="p-4 text-center">
          <p className="text-sm font-medium text-gray-500">Interviews</p>
          <p className="mt-2 text-3xl font-bold text-indigo-600">{data.interviews}</p>
        </div>
        <div className="p-4 text-center">
          <p className="text-sm font-medium text-gray-500">Selected</p>
          <p className="mt-2 text-3xl font-bold text-green-600">{data.selected}</p>
        </div>
        <div className="p-4 text-center">
          <p className="text-sm font-medium text-gray-500">Rejected</p>
          <p className="mt-2 text-3xl font-bold text-red-600">{data.rejected}</p>
        </div>
      </div>
      <div className="bg-gray-50 px-4 py-3 border-t border-gray-200 sm:px-6">
        <div className="flex flex-wrap justify-center gap-6 text-sm">
          <div>
            <span className="text-gray-500">Success Rate:</span>{' '}
            <span className="font-semibold text-gray-900">
              {data.success_rate !== null ? `${data.success_rate}%` : 'Not enough data'}
            </span>
          </div>
          <div>
            <span className="text-gray-500">Interview Conversion:</span>{' '}
            <span className="font-semibold text-gray-900">
              {data.interview_conversion !== null ? `${data.interview_conversion}%` : 'Not enough data'}
            </span>
          </div>
          <div>
            <span className="text-gray-500">Selection Rate:</span>{' '}
            <span className="font-semibold text-gray-900">
              {data.selection_rate !== null ? `${data.selection_rate}%` : 'Not enough data'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
