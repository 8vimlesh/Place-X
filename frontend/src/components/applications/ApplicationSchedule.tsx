import { useCalendarEvents } from '../../hooks/useCalendar';
import { CalendarEventType } from '../../types/calendar';
import { formatDateTime } from '../../lib/datetime';
import { CalendarIcon, ArrowRight, Video, CheckSquare, CalendarClock } from 'lucide-react';
import { Link } from 'react-router-dom';

interface ApplicationScheduleProps {
  applicationId: string;
}

export default function ApplicationSchedule({ applicationId }: ApplicationScheduleProps) {
  // Fetch future events for this application
  const start = new Date();
  start.setHours(0, 0, 0, 0); // Start of today
  const end = new Date();
  end.setMonth(end.getMonth() + 3); // Look 3 months ahead

  const { data, isLoading } = useCalendarEvents({
    start: start.toISOString(),
    end: end.toISOString(),
    application_id: applicationId,
    types: ['INTERVIEW', 'ASSESSMENT', 'FOLLOW_UP']
  });

  const events = data?.events || [];

  if (isLoading) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 animate-pulse">
        <div className="h-5 bg-gray-200 rounded w-1/2 mb-4"></div>
        <div className="space-y-3">
          <div className="h-10 bg-gray-100 rounded"></div>
          <div className="h-10 bg-gray-100 rounded"></div>
        </div>
      </div>
    );
  }

  if (events.length === 0) {
    return null; // Or show empty state
  }

  const getIcon = (type: CalendarEventType) => {
    switch (type) {
      case 'INTERVIEW': return <Video className="w-4 h-4 text-blue-500" />;
      case 'ASSESSMENT': return <CheckSquare className="w-4 h-4 text-purple-500" />;
      case 'FOLLOW_UP': return <CalendarClock className="w-4 h-4 text-teal-500" />;
      default: return <CalendarIcon className="w-4 h-4 text-gray-500" />;
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200">
      <div className="p-4 border-b border-gray-100 flex justify-between items-center">
        <h3 className="text-sm font-semibold text-gray-900 flex items-center gap-2">
          <CalendarIcon className="w-4 h-4 text-gray-400" />
          Schedule
        </h3>
        <span className="bg-gray-100 text-gray-600 text-xs font-medium px-2 py-0.5 rounded-full">
          {events.length}
        </span>
      </div>

      <div className="p-4 space-y-3">
        {events.map((event) => (
          <div key={event.id} className="flex items-start gap-3">
            <div className="mt-0.5 p-1.5 bg-gray-50 rounded border border-gray-100">
              {getIcon(event.type)}
            </div>
            <div>
              <p className="text-sm font-medium text-gray-900">{event.title}</p>
              <p className="text-xs text-gray-500">
                {formatDateTime(event.start, 'MMM d · p')}
              </p>
            </div>
          </div>
        ))}
      </div>
      
      <div className="p-3 border-t border-gray-100 bg-gray-50">
        <Link 
          to="/calendar"
          className="flex items-center justify-center gap-1 text-sm font-medium text-blue-600 hover:text-blue-700 hover:bg-blue-50 py-1.5 rounded-md transition-colors"
        >
          View in Calendar
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}
