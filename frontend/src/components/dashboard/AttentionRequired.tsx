import { Link } from 'react-router-dom';
import { ArrowRight, AlertTriangle, Video, CheckSquare, Target, CalendarClock, Briefcase, CheckCircle2 } from 'lucide-react';
import { AttentionRequiredItem } from '../../api/dashboard';
import { formatDateTime } from '../../lib/datetime';

interface AttentionRequiredProps {
  items: AttentionRequiredItem[];
}

export default function AttentionRequired({ items }: AttentionRequiredProps) {
  if (items.length === 0) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 flex flex-col items-center justify-center text-center h-full">
        <div className="w-12 h-12 bg-green-50 rounded-full flex items-center justify-center mb-4">
          <CheckCircle2 className="w-6 h-6 text-green-500" />
        </div>
        <h3 className="text-lg font-semibold text-gray-900">You're all caught up.</h3>
        <p className="text-gray-500 mt-1 max-w-sm">No urgent placement activities require your attention.</p>
      </div>
    );
  }

  const getIcon = (type: string) => {
    switch (type) {
      case 'INTERVIEW': return <Video className="w-5 h-5 text-red-500" />;
      case 'ASSESSMENT': return <CheckSquare className="w-5 h-5 text-red-500" />;
      case 'PREPARATION_TASK': return <Target className="w-5 h-5 text-orange-500" />;
      case 'FOLLOW_UP': return <CalendarClock className="w-5 h-5 text-orange-500" />;
      case 'JOB_DEADLINE': return <Briefcase className="w-5 h-5 text-red-500" />;
      default: return <AlertTriangle className="w-5 h-5 text-red-500" />;
    }
  };

  const getUrl = (item: AttentionRequiredItem) => {
    // Basic deep link mapping based on type
    switch (item.type) {
      case 'INTERVIEW': return `/interviews/${item.id.split(':')[1] || item.id}`;
      case 'ASSESSMENT': return `/assessments/${item.id.split(':')[1] || item.id}`;
      case 'PREPARATION_TASK': return `/preparation`;
      case 'FOLLOW_UP': return `/applications/${item.id.split(':')[1] || item.id}`;
      case 'JOB_DEADLINE': return `/jobs/${item.id.split(':')[1] || item.id}`;
      default: return '/dashboard';
    }
  };

  const getActionText = (type: string) => {
    switch (type) {
      case 'INTERVIEW': return 'View Interview';
      case 'ASSESSMENT': return 'View Assessment';
      case 'PREPARATION_TASK': return 'View Task';
      case 'FOLLOW_UP': return 'View Application';
      case 'JOB_DEADLINE': return 'View Job';
      default: return 'View Details';
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-red-200 overflow-hidden">
      <div className="bg-red-50 px-6 py-4 border-b border-red-100 flex items-center gap-2">
        <AlertTriangle className="w-5 h-5 text-red-600" />
        <h2 className="text-lg font-bold text-red-900 uppercase tracking-wide">Attention Required</h2>
      </div>
      
      <div className="divide-y divide-gray-100">
        {items.map((item, idx) => (
          <div key={`${item.id}-${idx}`} className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors hover:bg-gray-50">
            <div className="flex items-start gap-4">
              <div className="mt-1 bg-white p-2 rounded-lg border border-gray-100 shadow-sm">
                {getIcon(item.type)}
              </div>
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className={`text-xs font-bold uppercase tracking-wider px-2 py-0.5 rounded ${
                    item.message.toLowerCase().includes('overdue') 
                      ? 'bg-red-100 text-red-700' 
                      : 'bg-orange-100 text-orange-700'
                  }`}>
                    {item.message}
                  </span>
                </div>
                <h3 className="text-base font-semibold text-gray-900">{item.title}</h3>
                {(item.company_name || item.role) && (
                  <p className="text-sm text-gray-600 mt-1">
                    {item.company_name} {item.company_name && item.role && '·'} {item.role}
                  </p>
                )}
              </div>
            </div>
            
            <Link 
              to={getUrl(item)}
              className="inline-flex items-center justify-center sm:justify-end gap-1 text-sm font-medium text-blue-600 hover:text-blue-700 w-full sm:w-auto"
            >
              {getActionText(item.type)}
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
