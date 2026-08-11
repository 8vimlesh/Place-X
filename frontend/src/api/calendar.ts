import { client } from './client';
import { CalendarResponse, CalendarEventType } from '../types/calendar';

export interface GetCalendarEventsParams {
  start: string;
  end: string;
  types?: CalendarEventType[];
  company_id?: string;
  application_id?: string;
  limit?: number;
}

export const calendarApi = {
  getEvents: async (params: GetCalendarEventsParams) => {
    // Convert array of types to a URL search params structure correctly if needed
    // Axios usually handles this if paramsSerializer is configured, but let's just pass it
    const response = await client.get<CalendarResponse>('/calendar/events', { params });
    return response.data;
  },
};
