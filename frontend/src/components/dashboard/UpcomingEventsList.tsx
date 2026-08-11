import { Link } from 'react-router-dom';
import { ArrowRight, Calendar, Video, CheckSquare, Target, CalendarClock, Briefcase } from 'lucide-react';
import type { UpcomingEventItem } from '../../api/dashboard';
import { formatDateTime } from '../../lib/datetime';

interface UpcomingEventsListProps {
  events: UpcomingEventItem[];
}

export default function UpcomingEventsList({ events }: UpcomingEventsListProps) {
  const getIcon = (type: string) => {
    switch (type) {
      case 'INTERVIEW': return <Video className="w-4 h-4 text-blue-500" />;
      case 'ASSESSMENT': return <CheckSquare className="w-4 h-4 text-purple-500" />;
      case 'PREPARATION_TASK': return <Target className="w-4 h-4 text-emerald-500" />;
      case 'FOLLOW_UP': return <CalendarClock className="w-4 h-4 text-teal-500" />;
      case 'JOB_DEADLINE': return <Briefcase className="w-4 h-4 text-orange-500" />;
      default: return <Calendar className="w-4 h-4 text-gray-500" />;
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden h-full flex flex-col">
      <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
        <h3 className="font-semibold text-gray-900 flex items-center gap-2">
          <Calendar className="w-4 h-4 text-gray-400" />
          Upcoming
        </h3>
      </div>
      
      <div className="flex-1 overflow-y-auto p-4">
        {events.length === 0 ? (
          <div className="text-center py-6 text-gray-500">
            <p className="text-sm">No upcoming events scheduled.</p>
          </div>
        ) : (
          <div className="relative border-l-2 border-gray-100 ml-3 space-y-6">
            {events.map((event, idx) => (
              <div key={`${event.id}-${idx}`} className="relative pl-6">
                <span className="absolute -left-[9px] top-1 w-4 h-4 rounded-full bg-white border-2 border-gray-200" />
                
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 p-1.5 bg-gray-50 rounded shadow-sm border border-gray-100">
                    {getIcon(event.type)}
                  </div>
                  <div>
                    <p className="text-xs font-bold text-gray-500 mb-0.5">
                      {formatDateTime(new Date(event.date), 'MMM d')}
                    </p>
                    <p className="text-sm font-semibold text-gray-900 leading-snug">
                      {event.title}
                    </p>
                    {(event.company_name || event.role) && (
                      <p className="text-xs text-gray-600 mt-0.5">
                        {event.company_name} {event.company_name && event.role && '·'} {event.role}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="p-3 border-t border-gray-100 bg-gray-50/50 mt-auto">
        <Link 
          to="/calendar"
          className="flex items-center justify-center gap-1 text-sm font-medium text-blue-600 hover:text-blue-700 hover:bg-blue-50 py-1.5 rounded-md transition-colors"
        >
          View Full Calendar
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}
