import { CompanyOverview } from '../../api/companies';
import { Briefcase, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function CompanyJobs({ jobs }: { jobs: CompanyOverview['jobs'] }) {
  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 h-full">
      <div className="p-6 border-b border-gray-100 flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-900">Jobs at this company</h3>
        <Link to="/jobs" className="text-sm font-medium text-blue-600 hover:text-blue-500">View All Jobs</Link>
      </div>

      {jobs.length === 0 ? (
        <div className="p-8 text-center">
          <Briefcase className="mx-auto h-8 w-8 text-gray-300 mb-3" />
          <p className="text-sm text-gray-500">No jobs recorded for this company yet.</p>
          <Link to="/jobs" className="mt-4 inline-flex items-center text-sm font-medium text-blue-600 hover:text-blue-500">
            Add Job <ArrowRight className="ml-1 h-4 w-4" />
          </Link>
        </div>
      ) : (
        <ul className="divide-y divide-gray-100">
          {jobs.map((job) => (
            <li key={job._id} className="p-6 hover:bg-gray-50 transition-colors">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h4 className="font-semibold text-gray-900">{job.title}</h4>
                  <div className="mt-1 text-sm text-gray-500 flex items-center gap-3">
                    <span>{job.job_type}</span>
                    {job.work_mode && <span>· {job.work_mode}</span>}
                    {job.location && job.location.length > 0 && <span>· {job.location.join(', ')}</span>}
                  </div>
                </div>
                <div className="flex flex-col items-end text-sm">
                  {job.ctc && <span className="font-medium text-gray-900 mb-1">{job.ctc}</span>}
                  <Link to={`/jobs`} className="text-blue-600 hover:text-blue-700 font-medium flex items-center">
                    View <ArrowRight className="h-3 w-3 ml-1" />
                  </Link>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
