import { useJobSkillGap } from '../../hooks/useSkills';
import { Loader2, CheckCircle2, AlertTriangle, XCircle } from 'lucide-react';

export default function SkillGapAnalysis({ jobId }: { jobId: string }) {
  const { data, isLoading, error } = useJobSkillGap(jobId);

  if (isLoading) {
    return (
      <div className="flex justify-center py-6">
        <Loader2 className="h-6 w-6 animate-spin text-blue-600" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="text-center py-6 text-sm text-gray-500">
        Unable to load skill gap analysis.
      </div>
    );
  }

  const { match_summary, skills } = data;
  const total = match_summary.matched + match_summary.partial + match_summary.missing;
  
  if (total === 0) {
    return (
      <div className="text-center py-6 text-sm text-gray-500">
        This job does not have any specific skill requirements listed.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-green-50 rounded-lg p-3 border border-green-100 text-center">
          <div className="text-2xl font-bold text-green-700">{match_summary.matched}</div>
          <div className="text-xs font-medium text-green-800 mt-1 uppercase tracking-wider">Matched</div>
        </div>
        <div className="bg-yellow-50 rounded-lg p-3 border border-yellow-100 text-center">
          <div className="text-2xl font-bold text-yellow-700">{match_summary.partial}</div>
          <div className="text-xs font-medium text-yellow-800 mt-1 uppercase tracking-wider">Partial</div>
        </div>
        <div className="bg-red-50 rounded-lg p-3 border border-red-100 text-center">
          <div className="text-2xl font-bold text-red-700">{match_summary.missing}</div>
          <div className="text-xs font-medium text-red-800 mt-1 uppercase tracking-wider">Missing</div>
        </div>
      </div>

      <ul className="divide-y divide-gray-100 border-t border-gray-100">
        {skills.map((skill) => (
          <li key={skill.skill_id} className="py-3 flex items-start justify-between">
            <div className="flex items-start">
              {skill.status === 'matched' && <CheckCircle2 className="h-5 w-5 text-green-500 mt-0.5 mr-3 flex-shrink-0" />}
              {skill.status === 'partial' && <AlertTriangle className="h-5 w-5 text-yellow-500 mt-0.5 mr-3 flex-shrink-0" />}
              {skill.status === 'missing' && <XCircle className="h-5 w-5 text-red-500 mt-0.5 mr-3 flex-shrink-0" />}
              
              <div>
                <p className="text-sm font-medium text-gray-900">
                  {skill.name}
                  {skill.is_required && <span className="ml-2 inline-flex items-center rounded-md bg-gray-100 px-2 py-1 text-xs font-medium text-gray-600 ring-1 ring-inset ring-gray-500/10">Required</span>}
                </p>
                <div className="mt-1 flex items-center text-xs text-gray-500 gap-x-2">
                  <span className="font-medium text-gray-700">Required: {skill.required_level}</span>
                  <span>vs</span>
                  <span className={`font-medium ${
                    skill.status === 'matched' ? 'text-green-700' :
                    skill.status === 'partial' ? 'text-yellow-700' : 'text-red-700'
                  }`}>
                    {skill.user_level ? `You: ${skill.user_level}` : 'Missing'}
                  </span>
                </div>
              </div>
            </div>
            
            {skill.status !== 'matched' && (
              <button disabled className="text-xs font-medium text-blue-600 hover:text-blue-700 opacity-50 cursor-not-allowed border border-blue-200 bg-blue-50 px-2 py-1 rounded-md">
                Add Task
              </button>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
