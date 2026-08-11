import { Job } from '../../api/jobs';

export default function JobEligibility({ data }: { data: Job }) {
  

  const hasEligibility = data.minimum_cgpa || data.graduation_year || (data.eligible_branches && data.eligible_branches.length > 0) || data.experience_required || data.eligibility_criteria;

  if (!hasEligibility) {
    return null;
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <h2 className="text-lg font-semibold text-gray-900 mb-4">Eligibility</h2>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {data.minimum_cgpa && (
          <div>
            <dt className="text-sm font-medium text-gray-500">Minimum CGPA</dt>
            <dd className="mt-1 text-sm text-gray-900">{data.minimum_cgpa}</dd>
          </div>
        )}
        
        {data.graduation_year && (
          <div>
            <dt className="text-sm font-medium text-gray-500">Graduation Year</dt>
            <dd className="mt-1 text-sm text-gray-900">{data.graduation_year}</dd>
          </div>
        )}
        
        {data.experience_required && (
          <div>
            <dt className="text-sm font-medium text-gray-500">Experience</dt>
            <dd className="mt-1 text-sm text-gray-900">{data.experience_required}</dd>
          </div>
        )}
        
        {data.eligible_branches && data.eligible_branches.length > 0 && (
          <div className="sm:col-span-2">
            <dt className="text-sm font-medium text-gray-500">Eligible Branches</dt>
            <dd className="mt-1 text-sm text-gray-900">{data.eligible_branches.join(', ')}</dd>
          </div>
        )}

        {data.eligibility_criteria && (
          <div className="sm:col-span-2">
            <dt className="text-sm font-medium text-gray-500">Other Criteria</dt>
            <dd className="mt-1 text-sm text-gray-900">{data.eligibility_criteria}</dd>
          </div>
        )}
      </div>
    </div>
  );
}
