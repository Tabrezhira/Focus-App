// Moving through the calendar. Days are text, for example 2027-01-05.
import { localDay } from './sessions';

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

/** The start of a day on the phone's clock. */
export function dateOf(day: string): Date {
  const [year = 0, month = 1, date = 1] = day.split('-').map(Number);
  return new Date(year, month - 1, date);
}

/** Moves by calendar days. Counting 24 hours would go wrong when the clock changes in spring or autumn. */
export function addDays(day: string, count: number): string {
  const date = dateOf(day);
  return localDay(new Date(date.getFullYear(), date.getMonth(), date.getDate() + count));
}

/** The full name of a day's weekday. */
export const weekdayOf = (day: string): string => WEEKDAYS[dateOf(day).getDay()] ?? '';
