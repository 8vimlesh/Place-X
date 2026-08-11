import { AnalyticsOverview } from '../../api/analytics';

export default function SkillGapAnalytics({ data }: { data: AnalyticsOverview['skill_gaps'] }) {
  if (!data || data.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 h-full">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Most Common Skill Gaps</h3>
        <p className="text-gray-500 text-sm text-center py-6">No significant skill gaps found.</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 h-full">
      <h3 className="text-lg font-semibold text-gray-900 mb-6">Most Common Skill Gaps</h3>
      <div className="space-y-4">
        {data.map((gap, idx) => (
          <div key={idx} className="flex justify-between items-center p-3 bg-red-50 rounded-lg border border-red-100">
            <div>
              <p className="text-sm font-medium text-red-900">{gap._id}</p>
              <p className="text-xs text-red-700">Missing/Partial in {gap.missing_count} jobs</p>
            </div>
            <div className="text-right">
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                Gap
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
