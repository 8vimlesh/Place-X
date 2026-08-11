import { Link } from 'react-router-dom';
import { Bookmark, ArrowRight } from 'lucide-react';
import type { SavedJobItem } from '../../api/dashboard';
import { formatDateTime } from '../../lib/datetime';

interface SavedJobsWidgetProps {
  jobs: SavedJobItem[];
}

export default function SavedJobsWidget({ jobs }: SavedJobsWidgetProps) {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden h-full flex flex-col">
      <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
        <h3 className="font-semibold text-gray-900 flex items-center gap-2">
          <Bookmark className="w-4 h-4 text-gray-400" />
          Saved Jobs
        </h3>
      </div>
      
      <div className="flex-1 overflow-y-auto">
        {jobs.length === 0 ? (
          <div className="p-8 text-center flex flex-col items-center justify-center h-full text-gray-500">
            <Bookmark className="w-8 h-8 text-gray-300 mb-2" />
            <p className="text-sm">No saved jobs.</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {jobs.map(job => (
              <Link 
                key={job.id} 
                to={`/jobs/${job.id}`}
                className="block p-4 hover:bg-gray-50 transition-colors"
              >
                <h4 className="text-sm font-semibold text-gray-900 truncate">{job.role}</h4>
                <p className="text-xs text-gray-600 truncate mt-0.5">{job.company_name}</p>
                {job.deadline && (
                  <p className="text-[10px] text-gray-400 mt-2 flex items-center gap-1">
                    Closes {formatDateTime(new Date(job.deadline))}
                  </p>
                )}
              </Link>
            ))}
          </div>
        )}
      </div>

      <div className="p-3 border-t border-gray-100 bg-gray-50/50 mt-auto">
        <Link 
          to="/applications?status=Saved"
          className="flex items-center justify-center gap-1 text-sm font-medium text-blue-600 hover:text-blue-700 hover:bg-blue-50 py-1.5 rounded-md transition-colors"
        >
          View All Saved
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}
