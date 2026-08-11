import { Link } from 'react-router-dom';
import { ArrowRight, Building2, Clock } from 'lucide-react';
import { ActiveApplicationItem } from '../../api/dashboard';
import { formatDistanceToNow } from 'date-fns';

interface ActiveApplicationsListProps {
  applications: ActiveApplicationItem[];
}

export default function ActiveApplicationsList({ applications }: ActiveApplicationsListProps) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Applied': return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'Assessment': return 'bg-orange-50 text-orange-700 border-orange-200';
      case 'Shortlisted': return 'bg-orange-100 text-orange-800 border-orange-300';
      case 'Interview': return 'bg-purple-50 text-purple-700 border-purple-200';
      case 'Selected': return 'bg-green-50 text-green-700 border-green-200';
      case 'On Hold': return 'bg-yellow-50 text-yellow-700 border-yellow-200';
      default: return 'bg-gray-50 text-gray-700 border-gray-200';
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden h-full flex flex-col">
      <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
        <h3 className="font-semibold text-gray-900">Active Applications</h3>
      </div>
      
      <div className="flex-1 overflow-y-auto">
        {applications.length === 0 ? (
          <div className="p-8 text-center flex flex-col items-center justify-center h-full text-gray-500">
            <Building2 className="w-8 h-8 text-gray-300 mb-2" />
            <p className="text-sm">No active applications found.</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {applications.map(app => (
              <Link 
                key={app.id} 
                to={`/applications/${app.id}`}
                className="block p-4 hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-center justify-between mb-1">
                  <h4 className="text-sm font-semibold text-gray-900">{app.company_name}</h4>
                  <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded border ${getStatusColor(app.status)}`}>
                    {app.status}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <p className="text-xs text-gray-600">{app.role}</p>
                  <p className="text-[10px] text-gray-400 flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {formatDistanceToNow(new Date(app.updated_at), { addSuffix: true })}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      <div className="p-3 border-t border-gray-100 bg-gray-50/50 mt-auto">
        <Link 
          to="/applications"
          className="flex items-center justify-center gap-1 text-sm font-medium text-blue-600 hover:text-blue-700 hover:bg-blue-50 py-1.5 rounded-md transition-colors"
        >
          View All Applications
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}
