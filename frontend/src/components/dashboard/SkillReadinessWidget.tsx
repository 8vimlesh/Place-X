import { Link } from 'react-router-dom';
import { ArrowRight, UserCheck } from 'lucide-react';
import type { SkillReadiness } from '../../api/dashboard';

interface SkillReadinessWidgetProps {
  skills: SkillReadiness;
}

export default function SkillReadinessWidget({ skills }: SkillReadinessWidgetProps) {
  const total = skills.strong_coverage + skills.partial_coverage + skills.missing;
  
  if (total === 0) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden h-full flex flex-col items-center justify-center p-6 text-center">
        <UserCheck className="w-8 h-8 text-gray-300 mb-3" />
        <h3 className="font-semibold text-gray-900 mb-1">Add your skills</h3>
        <p className="text-sm text-gray-500 mb-4">Complete your profile to see skill readiness insights.</p>
        <Link to="/preparation" className="text-sm font-medium text-blue-600 hover:text-blue-700">
          Setup Profile &rarr;
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden h-full flex flex-col">
      <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
        <h3 className="font-semibold text-gray-900 flex items-center gap-2">
          <UserCheck className="w-4 h-4 text-gray-400" />
          Skill Readiness
        </h3>
      </div>
      
      <div className="p-5 flex-1 flex flex-col">
        <div className="space-y-4 mb-6">
          <div>
            <div className="flex justify-between text-sm mb-1">
              <span className="font-medium text-gray-700">Strong Coverage</span>
              <span className="font-semibold text-gray-900">{skills.strong_coverage} skills</span>
            </div>
            <div className="w-full bg-gray-100 rounded-full h-1.5">
              <div className="bg-green-500 h-1.5 rounded-full" style={{ width: `${(skills.strong_coverage / total) * 100}%` }}></div>
            </div>
          </div>
          <div>
            <div className="flex justify-between text-sm mb-1">
              <span className="font-medium text-gray-700">Partial Coverage</span>
              <span className="font-semibold text-gray-900">{skills.partial_coverage} skills</span>
            </div>
            <div className="w-full bg-gray-100 rounded-full h-1.5">
              <div className="bg-yellow-400 h-1.5 rounded-full" style={{ width: `${(skills.partial_coverage / total) * 100}%` }}></div>
            </div>
          </div>
          <div>
            <div className="flex justify-between text-sm mb-1">
              <span className="font-medium text-gray-700">Missing</span>
              <span className="font-semibold text-gray-900">{skills.missing} skills</span>
            </div>
            <div className="w-full bg-gray-100 rounded-full h-1.5">
              <div className="bg-red-400 h-1.5 rounded-full" style={{ width: `${(skills.missing / total) * 100}%` }}></div>
            </div>
          </div>
        </div>

        {skills.top_skill_gaps.length > 0 && (
          <div className="flex-1">
            <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Top Skill Gaps</h4>
            <div className="flex flex-wrap gap-2">
              {skills.top_skill_gaps.map(gap => (
                <span key={gap} className="px-2.5 py-1 bg-red-50 text-red-700 border border-red-100 rounded-md text-xs font-medium">
                  {gap}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="p-3 border-t border-gray-100 bg-gray-50/50 mt-auto">
        <Link 
          to="/preparation"
          className="flex items-center justify-center gap-1 text-sm font-medium text-blue-600 hover:text-blue-700 hover:bg-blue-50 py-1.5 rounded-md transition-colors"
        >
          View Skill Gaps
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}
