import { Clock, ArrowRight } from 'lucide-react';
import { DeadlineWatchItem } from '../../api/dashboard';
import { formatDistanceToNow } from 'date-fns';
import { Link } from 'react-router-dom';

interface DeadlineWatchWidgetProps {
  deadlines: DeadlineWatchItem[];
}

export default function DeadlineWatchWidget({ deadlines }: DeadlineWatchWidgetProps) {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden h-full flex flex-col">
      <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
        <h3 className="font-semibold text-gray-900 flex items-center gap-2">
          <Clock className="w-4 h-4 text-orange-500" />
          Deadline Watch
        </h3>
      </div>
      
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {deadlines.length === 0 ? (
          <div className="text-center py-6 text-gray-500">
            <p className="text-sm">No upcoming deadlines.</p>
          </div>
        ) : (
          deadlines.map(deadline => (
            <div key={deadline.id} className="flex justify-between items-center p-3 bg-orange-50/50 border border-orange-100 rounded-lg">
              <div className="min-w-0 pr-4">
                <p className="text-xs font-semibold text-gray-900 truncate">{deadline.title}</p>
                {deadline.company_name && (
                  <p className="text-[10px] text-gray-600 truncate mt-0.5">{deadline.company_name}</p>
                )}
              </div>
              <div className="text-right flex-shrink-0">
                <p className="text-xs font-bold text-orange-600">
                  {formatDistanceToNow(new Date(deadline.date), { addSuffix: true })}
                </p>
              </div>
            </div>
          ))
        )}
      </div>
      
      <div className="p-3 border-t border-gray-100 bg-gray-50/50 mt-auto">
        <Link 
          to="/calendar"
          className="flex items-center justify-center gap-1 text-sm font-medium text-orange-600 hover:text-orange-700 hover:bg-orange-50 py-1.5 rounded-md transition-colors"
        >
          View Calendar
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}
