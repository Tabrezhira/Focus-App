// Rules for parachutes: at most 1 is held, and a refill comes on the 1st if none is held then.
import { localDay } from './sessions';

const monthOf = (date: Date) => localDay(date).slice(0, 7);

/**
 * The month a refill is due for, or null if none is due.
 * It is due once a new month has started since the last parachute was used.
 */
export function refillMonth(held: number, lastUsed: Date, now: Date): string | null {
  const month = monthOf(now);
  return held === 0 && monthOf(lastUsed) < month ? month : null;
}

/** The next day a refill can come. */
export function nextRefillDay(now: Date): Date {
  return new Date(now.getFullYear(), now.getMonth() + 1, 1);
}

const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

/** The name of month 1 to 12. */
export const monthName = (month: number): string => MONTHS[month - 1] ?? '';

/** A saved day as people say it, for example 1 January. */
export function shortDate(day: string): string {
  const [, month = 1, date] = day.split('-').map(Number);
  return `${date} ${monthName(month)}`;
}

/** The parachute button on the Lock screen, and the line below it. */
export function parachuteButton({ held, nextRefill }: { held: number; nextRefill: string }): {
  isOff: boolean;
  label: string;
  note: string;
} {
  return held < 1
    ? { isOff: true, label: 'No parachute left', note: `Next refill: ${shortDate(nextRefill)}` }
    : { isOff: false, label: `Use parachute (${held} left)`, note: 'There is no cancel button.' };
}
