import { useQuery } from '@tanstack/react-query';
import { calendarApi, GetCalendarEventsParams } from '../api/calendar';

export const useCalendarEvents = (params: GetCalendarEventsParams) => {
  return useQuery({
    queryKey: ['calendarEvents', params],
    queryFn: () => calendarApi.getEvents(params),
    enabled: !!params.start && !!params.end,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};
