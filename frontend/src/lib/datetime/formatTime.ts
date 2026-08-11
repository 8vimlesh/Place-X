import { format, parseISO } from 'date-fns';

export function formatTime(dateString: string | Date, formatStr: string = 'p'): string {
  if (!dateString) return '';
  const date = typeof dateString === 'string' ? parseISO(dateString) : dateString;
  return format(date, formatStr);
}
