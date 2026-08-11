import { CalendarEvent, CalendarEventType } from '../types/calendar';

export interface BigCalendarEvent extends CalendarEvent {
  start_date: Date;
  end_date: Date;
}

export function normalizeCalendarEvent(event: CalendarEvent): BigCalendarEvent {
  const start_date = new Date(event.start);
  
  // React Big Calendar requires an end date even if it's the same as start
  // For all_day events, if end is missing, we'll set it to the end of the day or just same as start
  let end_date = event.end ? new Date(event.end) : new Date(start_date);
  
  // If it's an all-day event but start and end are exactly the same, 
  // react-big-calendar might not span it correctly across the day, but it usually handles 'allDay' flag well
  // We'll let RBC's allDay prop handle it.

  return {
    ...event,
    start_date,
    end_date,
  };
}

export function getCalendarEventUrl(event: CalendarEvent): string {
  switch (event.type) {
    case 'INTERVIEW':
      return `/interviews/${event.entity_id}`;
    case 'ASSESSMENT':
      return `/assessments/${event.entity_id}`;
    case 'PREPARATION_TASK':
      return `/preparation/tasks/${event.entity_id}`;
    case 'JOB_DEADLINE':
      return `/jobs/${event.entity_id}`;
    case 'FOLLOW_UP':
      return `/applications/${event.entity_id}`;
    default:
      return '#';
  }
}
