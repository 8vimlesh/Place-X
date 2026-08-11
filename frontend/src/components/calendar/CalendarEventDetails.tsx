import { Link } from 'react-router-dom';
import { X, Calendar as CalendarIcon, Clock, Building2, Briefcase, ExternalLink } from 'lucide-react';
import { BigCalendarEvent, getCalendarEventUrl } from '../../utils/calendar';
import { formatDateTime } from '../../lib/datetime';
import { CalendarEventType } from '../../types/calendar';

interface CalendarEventDetailsProps {
  event: BigCalendarEvent;
  onClose: () => void;
}

export const CalendarEventDetails: React.FC<CalendarEventDetailsProps> = ({ event, onClose }) => {
  const url = getCalendarEventUrl(event);
  
  const getActionText = () => {
    switch (event.type) {
      case 'INTERVIEW': return 'View Interview';
      case 'ASSESSMENT': return 'View Assessment';
      case 'JOB_DEADLINE': return 'View Job Details';
      case 'PREPARATION_TASK': return 'View Task';
      case 'FOLLOW_UP': return 'View Application';
      default: return 'View Details';
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
      <div className="bg-white rounded-xl shadow-xl border border-gray-200 w-full max-w-md overflow-hidden relative">
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 focus:outline-none"
        >
          <X className="w-5 h-5" />
        </button>
        
        <div className="p-6">
          <div className="mb-4 pr-6">
            <span className="inline-block px-2 py-1 text-xs font-semibold uppercase tracking-wider text-blue-600 bg-blue-50 rounded mb-2">
              {event.type.replace('_', ' ')}
            </span>
            <h2 className="text-xl font-bold text-gray-900 leading-tight">{event.title}</h2>
          </div>

          <div className="space-y-4 mb-8">
            <div className="flex items-start gap-3 text-sm text-gray-600">
              <CalendarIcon className="w-5 h-5 text-gray-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-medium text-gray-900">
                  {formatDateTime(event.start_date, 'PPPP')}
                </p>
                {!event.all_day && (
                  <p className="flex items-center gap-1 mt-1">
                    <Clock className="w-4 h-4 text-gray-400" />
                    {formatDateTime(event.start_date, 'p')} 
                    {event.end_date && event.end_date.getTime() !== event.start_date.getTime() ? ` - ${formatDateTime(event.end_date, 'p')}` : ''}
                  </p>
                )}
                {event.all_day && (
                  <p className="text-gray-500 mt-0.5">All Day Event</p>
                )}
              </div>
            </div>

            {event.company && (
              <div className="flex items-start gap-3 text-sm text-gray-600">
                <Building2 className="w-5 h-5 text-gray-400 shrink-0" />
                <span className="font-medium text-gray-900">{event.company}</span>
              </div>
            )}
            
            {event.job && (
              <div className="flex items-start gap-3 text-sm text-gray-600">
                <Briefcase className="w-5 h-5 text-gray-400 shrink-0" />
                <span className="text-gray-700">{event.job}</span>
              </div>
            )}
          </div>

          <div className="pt-4 border-t border-gray-100 flex justify-end">
            <Link
              to={url}
              onClick={onClose}
              className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              {getActionText()}
              <ExternalLink className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
