import { Job } from '../../api/jobs';
import { Building2, MapPin, Briefcase, Clock, IndianRupee } from 'lucide-react';
import { Link } from 'react-router-dom';
import JobBookmarkButton from './JobBookmarkButton';

export default function JobHeader({ data }: { data: Job }) {
  const { company } = data;

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 flex flex-col sm:flex-row justify-between gap-6">
      <div className="flex items-start gap-5">
        <Link to={`/companies/${company?.id || company?._id}`} className="h-16 w-16 flex-shrink-0 bg-gray-50 rounded-lg flex items-center justify-center overflow-hidden border border-gray-100 mt-1 hover:border-blue-300 transition-colors">
          {company?.logo_url ? (
            <img src={company.logo_url} alt={company.name} className="h-full w-full object-cover" />
          ) : (
            <Building2 className="h-8 w-8 text-gray-400" />
          )}
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{data.title}</h1>
          <Link to={`/companies/${company?.id || company?._id}`} className="text-lg font-medium text-blue-600 hover:text-blue-500 mb-2 block">
            {company?.name || 'Unknown Company'}
          </Link>
          
          <div className="flex flex-wrap items-center gap-y-2 gap-x-4 text-sm text-gray-600 mt-3">
            <span className="flex items-center">
              <Briefcase className="h-4 w-4 mr-1.5 text-gray-400" />
              {data.job_type}
            </span>
            <span className="flex items-center">
              <MapPin className="h-4 w-4 mr-1.5 text-gray-400" />
              {data.locations?.join(', ') || data.work_mode}
            </span>
            <span className="flex items-center">
              <Clock className="h-4 w-4 mr-1.5 text-gray-400" />
              {data.work_mode}
            </span>
            {data.ctc && (
              <span className="flex items-center font-medium text-gray-700">
                <IndianRupee className="h-4 w-4 mr-1.5 text-gray-400" />
                {data.ctc}
              </span>
            )}
          </div>
        </div>
      </div>
      
      <div className="flex items-start justify-end">
        <JobBookmarkButton jobId={data.id as string} isBookmarked={!!data.user_relationship?.bookmarked} />
      </div>
    </div>
  );
}
