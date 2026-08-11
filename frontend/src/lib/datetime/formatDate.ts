import { format, parseISO } from 'date-fns';

export function formatDate(dateString: string | Date, formatStr: string = 'PP'): string {
  if (!dateString) return '';
  const date = typeof dateString === 'string' ? parseISO(dateString) : dateString;
  return format(date, formatStr);
}
