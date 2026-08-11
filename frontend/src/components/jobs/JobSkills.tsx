import { Job } from '../../api/jobs';

export default function JobSkills({ data }: { data: Job }) {
  

  if (!data.skills || data.skills.length === 0) {
    return null;
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <h2 className="text-lg font-semibold text-gray-900 mb-4">Required Skills</h2>
      
      <div className="flex flex-wrap gap-3">
        {data.skills.map((skill, idx) => (
          <div key={idx} className="flex items-center gap-2 px-3 py-1.5 bg-gray-50 border border-gray-200 rounded-lg">
            <span className="text-sm font-medium text-gray-900">{skill.name}</span>
            {skill.required_level && (
              <span className="text-xs text-gray-500 bg-white px-2 py-0.5 rounded border border-gray-100">
                {skill.required_level}
              </span>
            )}
            {!skill.is_required && (
              <span className="text-[10px] uppercase tracking-wider font-bold text-gray-400">Preferred</span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
