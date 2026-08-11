import { useState, useMemo, useEffect } from 'react';
import { Calendar, dateFnsLocalizer, View, Views } from 'react-big-calendar';
import { format, parse, startOfWeek, getDay, addMonths, subMonths, startOfMonth, endOfMonth, startOfWeek as startOfWeekFn, endOfWeek } from 'date-fns';
import { enUS } from 'date-fns/locale';
import 'react-big-calendar/lib/css/react-big-calendar.css';
import './calendar-custom.css'; // We'll need to create this for specific styling overrides

import { useCalendarEvents } from '../../hooks/useCalendar';
import { CalendarEventType } from '../../types/calendar';
import { BigCalendarEvent, normalizeCalendarEvent } from '../../utils/calendar';
import { CalendarToolbar } from './CalendarToolbar';
import { CalendarEvent, eventStyleGetter } from './CalendarEvent';
import { CalendarFilters } from './CalendarFilters';
import { CalendarEventDetails } from './CalendarEventDetails';
import { Loader2 } from 'lucide-react';

const locales = {
  'en-US': enUS,
};

const localizer = dateFnsLocalizer({
  format,
  parse,
  startOfWeek,
  getDay,
  locales,
});

export const PlacementCalendar: React.FC = () => {
  const [view, setView] = useState<View>(Views.MONTH);
  const [date, setDate] = useState(new Date());
  const [selectedTypes, setSelectedTypes] = useState<CalendarEventType[]>([]);
  const [selectedEvent, setSelectedEvent] = useState<BigCalendarEvent | null>(null);

  // Calculate visible date range based on current view and date
  const { start, end } = useMemo(() => {
    let s, e;
    if (view === Views.MONTH) {
      s = startOfWeekFn(startOfMonth(date));
      e = endOfWeek(endOfMonth(date));
    } else if (view === Views.WEEK) {
      s = startOfWeekFn(date);
      e = endOfWeek(date);
    } else {
      // DAY or AGENDA
      s = new Date(date);
      s.setHours(0,0,0,0);
      e = new Date(date);
      e.setHours(23,59,59,999);
      if (view === Views.AGENDA) {
        e = addMonths(e, 1); // Agenda usually fetches a month ahead by default in rbc
      }
    }
    return { start: s.toISOString(), end: e.toISOString() };
  }, [view, date]);

  const { data, isLoading } = useCalendarEvents({
    start,
    end,
    types: selectedTypes.length > 0 ? selectedTypes : undefined,
  });

  const events = useMemo(() => {
    if (!data?.events) return [];
    return data.events.map(normalizeCalendarEvent);
  }, [data?.events]);

  const handleSelectEvent = (event: object) => {
    setSelectedEvent(event as BigCalendarEvent);
  };

  return (
    <div className="flex flex-col h-full min-h-[700px] bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden relative">
      <div className="p-4 sm:p-6 flex-1 flex flex-col">
        <CalendarFilters selectedTypes={selectedTypes} onChange={setSelectedTypes} />
        
        <div className="flex-1 relative">
          {isLoading && (
            <div className="absolute inset-0 z-10 flex items-center justify-center bg-white/50 backdrop-blur-sm">
              <div className="flex items-center gap-2 px-4 py-2 bg-white rounded-lg shadow border border-gray-200">
                <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
                <span className="text-sm font-medium text-gray-700">Loading schedule...</span>
              </div>
            </div>
          )}

          <Calendar
            localizer={localizer}
            events={events}
            startAccessor="start_date"
            endAccessor="end_date"
            allDayAccessor="all_day"
            view={view}
            onView={setView}
            date={date}
            onNavigate={setDate}
            onSelectEvent={handleSelectEvent}
            eventPropGetter={eventStyleGetter}
            components={{
              toolbar: CalendarToolbar,
              event: CalendarEvent as any,
            }}
            popup // Show popup when multiple events are on the same day in month view
            className="font-sans"
          />
        </div>
      </div>

      {selectedEvent && (
        <CalendarEventDetails 
          event={selectedEvent} 
          onClose={() => setSelectedEvent(null)} 
        />
      )}
    </div>
  );
};
