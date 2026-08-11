import { Link } from 'react-router-dom';
import { Calendar as CalendarIcon, Clock, ArrowRight, Video, CheckSquare, Briefcase, Target, CalendarClock } from 'lucide-react';
import { useCalendarEvents } from '../../hooks/useCalendar';
import { CalendarEventType } from '../../types/calendar';
import { formatTime } from '../../lib/datetime';

export default function TodaysSchedule() {
  // Get today's start and end bounds
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const end = new Date();
  end.setHours(23, 59, 59, 999);

  const { data, isLoading } = useCalendarEvents({
    start: start.toISOString(),
    end: end.toISOString(),
  });

  const getIcon = (type: CalendarEventType) => {
    switch (type) {
      case 'INTERVIEW': return <Video className="w-4 h-4 text-blue-500" />;
      case 'ASSESSMENT': return <CheckSquare className="w-4 h-4 text-purple-500" />;
      case 'JOB_DEADLINE': return <Briefcase className="w-4 h-4 text-orange-500" />;
      case 'PREPARATION_TASK': return <Target className="w-4 h-4 text-emerald-500" />;
      case 'FOLLOW_UP': return <CalendarClock className="w-4 h-4 text-teal-500" />;
      default: return null;
    }
  };

  const getColors = (type: CalendarEventType) => {
    switch (type) {
      case 'INTERVIEW': return 'bg-blue-50 border-blue-100';
      case 'ASSESSMENT': return 'bg-purple-50 border-purple-100';
      case 'JOB_DEADLINE': return 'bg-orange-50 border-orange-100';
      case 'PREPARATION_TASK': return 'bg-emerald-50 border-emerald-100';
      case 'FOLLOW_UP': return 'bg-teal-50 border-teal-100';
      default: return 'bg-gray-50 border-gray-100';
    }
  };

  const events = data?.events || [];

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden flex flex-col h-full max-h-[400px]">
      <div className="flex items-center justify-between p-4 border-b border-gray-100">
        <h3 className="text-sm font-semibold text-gray-900 flex items-center gap-2">
          <CalendarIcon className="w-4 h-4 text-gray-400" />
          Today's Schedule
        </h3>
        {events.length > 0 && (
          <span className="bg-gray-100 text-gray-600 text-xs font-medium px-2 py-0.5 rounded-full">
            {events.length}
          </span>
        )}
      </div>

      <div className="p-4 flex-1 overflow-y-auto">
        {isLoading ? (
          <div className="space-y-4 animate-pulse">
            {[1, 2].map((i) => (
              <div key={i} className="h-16 bg-gray-100 rounded-lg"></div>
            ))}
          </div>
        ) : events.length > 0 ? (
          <div className="space-y-3">
            {events.map((event) => (
              <div 
                key={event.id}
                className={`p-3 rounded-lg border flex items-start gap-3 ${getColors(event.type)}`}
              >
                <div className="mt-0.5 p-1.5 bg-white rounded-md shadow-sm">
                  {getIcon(event.type)}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <p className="text-sm font-semibold text-gray-900 truncate">
                      {event.title}
                    </p>
                    <span className="text-xs font-medium text-gray-500 whitespace-nowrap flex items-center gap-1">
                      {event.all_day ? 'All Day' : (
                        <>
                          <Clock className="w-3 h-3" />
                          {formatTime(event.start)}
                        </>
                      )}
                    </span>
                  </div>
                  {(event.company || event.job) && (
                    <p className="text-xs text-gray-600 truncate">
                      {event.company} {event.company && event.job && '·'} {event.job}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-6">
            <div className="mx-auto w-12 h-12 bg-gray-50 rounded-full flex items-center justify-center mb-3">
              <CalendarIcon className="w-6 h-6 text-gray-400" />
            </div>
            <p className="text-sm font-medium text-gray-900">Your calendar is clear.</p>
            <p className="text-xs text-gray-500 mt-1">No events scheduled for today.</p>
          </div>
        )}
      </div>

      <div className="p-3 border-t border-gray-100 bg-gray-50/50">
        <Link 
          to="/calendar"
          className="flex items-center justify-center gap-1 text-sm font-medium text-blue-600 hover:text-blue-700 hover:bg-blue-50 py-1.5 rounded-md transition-colors"
        >
          Open Calendar
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}
