import { Job } from '../../api/jobs';

export default function JobCompensation({ data }: { data: Job }) {
  

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const hasCompensationData = data.ctc || data.salary_min || data.salary_max || data.stipend;

  if (!hasCompensationData) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Compensation</h2>
        <p className="text-sm text-gray-500">Not specified</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <h2 className="text-lg font-semibold text-gray-900 mb-4">Compensation</h2>
      
      <div className="grid grid-cols-1 gap-4">
        {data.ctc && (
          <div>
            <dt className="text-sm font-medium text-gray-500">CTC</dt>
            <dd className="mt-1 text-sm font-semibold text-gray-900">{data.ctc}</dd>
          </div>
        )}
        
        {(data.salary_min || data.salary_max) && (
          <div>
            <dt className="text-sm font-medium text-gray-500">Salary Range</dt>
            <dd className="mt-1 text-sm text-gray-900">
              {data.salary_min ? formatCurrency(data.salary_min) : 'Up to '} 
              {data.salary_min && data.salary_max ? ' - ' : ''} 
              {data.salary_max ? formatCurrency(data.salary_max) : ' and above'}
            </dd>
          </div>
        )}

        {data.stipend && (
          <div>
            <dt className="text-sm font-medium text-gray-500">Stipend</dt>
            <dd className="mt-1 text-sm text-gray-900">{formatCurrency(data.stipend)} / month</dd>
          </div>
        )}
      </div>
    </div>
  );
}
