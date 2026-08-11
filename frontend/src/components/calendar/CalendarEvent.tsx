import { BigCalendarEvent } from '../../utils/calendar';
import { CalendarEventType } from '../../types/calendar';
import { Video, CheckSquare, Briefcase, CalendarClock, Target } from 'lucide-react';

interface CalendarEventProps {
  event: BigCalendarEvent;
}

export const CalendarEvent: React.FC<CalendarEventProps> = ({ event }) => {
  const getIcon = () => {
    switch (event.type) {
      case 'INTERVIEW': return <Video className="w-3 h-3" />;
      case 'ASSESSMENT': return <CheckSquare className="w-3 h-3" />;
      case 'JOB_DEADLINE': return <Briefcase className="w-3 h-3" />;
      case 'PREPARATION_TASK': return <Target className="w-3 h-3" />;
      case 'FOLLOW_UP': return <CalendarClock className="w-3 h-3" />;
      default: return null;
    }
  };

  const getColors = () => {
    switch (event.type) {
      case 'INTERVIEW': return 'bg-blue-100 border-blue-300 text-blue-800';
      case 'ASSESSMENT': return 'bg-purple-100 border-purple-300 text-purple-800';
      case 'JOB_DEADLINE': return 'bg-orange-100 border-orange-300 text-orange-800';
      case 'PREPARATION_TASK': return 'bg-emerald-100 border-emerald-300 text-emerald-800';
      case 'FOLLOW_UP': return 'bg-teal-100 border-teal-300 text-teal-800';
      default: return 'bg-gray-100 border-gray-300 text-gray-800';
    }
  };

  return (
    <div className={`flex items-center gap-1.5 px-1.5 py-0.5 h-full rounded border overflow-hidden ${getColors()}`} title={event.title}>
      <div className="shrink-0">{getIcon()}</div>
      <div className="truncate text-xs font-medium leading-tight">
        {event.title}
      </div>
    </div>
  );
};

export const eventStyleGetter = (event: BigCalendarEvent, start: Date, end: Date, isSelected: boolean) => {
  // We use our custom component for the content, but we can set the base container to transparent 
  // so our custom div fills it nicely.
  return {
    style: {
      backgroundColor: 'transparent',
      borderColor: 'transparent',
      padding: 0,
    }
  };
};
