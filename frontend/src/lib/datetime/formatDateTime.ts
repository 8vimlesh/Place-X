import { format, parseISO } from 'date-fns';

export function formatDateTime(dateString: string | Date, formatStr: string = 'PP p'): string {
  if (!dateString) return '';
  const date = typeof dateString === 'string' ? parseISO(dateString) : dateString;
  return format(date, formatStr);
}
