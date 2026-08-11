import { Lightbulb } from 'lucide-react';
import { AnalyticsOverview } from '../../api/analytics';

export default function InsightsCard({ data }: { data: AnalyticsOverview }) {
  const insights = [];
  
  // Rule 1: Source insight
  const sources = data.source_performance.filter(s => s.applications >= 5);
  if (sources.length > 0) {
    const bestSource = sources.reduce((prev, current) => {
      const prevRate = (prev.shortlisted / prev.applications);
      const currRate = (current.shortlisted / current.applications);
      return (currRate > prevRate) ? current : prev;
    });
    
    if (bestSource.shortlisted > 0) {
      insights.push(
        `Your strongest application source is **${bestSource._id}**. ${bestSource.shortlisted} of ${bestSource.applications} applications reached shortlist/interview stages.`
      );
    }
  }

  // Rule 2: Skill gap insight
  const topGap = data.skill_gaps?.[0];
  if (topGap && topGap.missing_count >= 3) {
    insights.push(
      `Priority Skill: **${topGap._id}** appears frequently in your target jobs, but you currently don't have it recorded. Consider adding it to your preparation plan to improve your coverage.`
    );
  }

  // Rule 3: Pipeline
  if (data.pipeline_health.active_applications > 0) {
    let msg = `You have ${data.pipeline_health.active_applications} active applications.`;
    if (data.pipeline_health.overdue_preparation > 0) {
      msg += ` Note: You have ${data.pipeline_health.overdue_preparation} overdue preparation tasks.`;
    }
    insights.push(msg);
  }

  if (insights.length === 0) {
    return null;
  }

  return (
    <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg shadow-sm border border-blue-100 p-6">
      <div className="flex items-center mb-4">
        <Lightbulb className="h-5 w-5 text-blue-600 mr-2" />
        <h3 className="text-lg font-semibold text-blue-900">Placement Insights</h3>
      </div>
      <div className="space-y-4">
        {insights.map((insight, idx) => (
          <div key={idx} className="bg-white bg-opacity-60 rounded-md p-4 text-sm text-blue-900">
            {/* Very simple markdown bold parser */}
            <span dangerouslySetInnerHTML={{ __html: insight.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') }} />
          </div>
        ))}
      </div>
    </div>
  );
}
