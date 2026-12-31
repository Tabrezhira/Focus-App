// Rules for parachutes and shields: at most 3 of each are held, and every 7 days in a row give one of each.
// A parachute also comes on the 1st if none is held then.
import { localDay } from './sessions';

/** Most parachutes, and most shields, that can be held. */
export const MAX_HELD = 3;

/** Days in a row for one of each. */
export const DAYS_TO_EARN = 7;

/** Days until the next one, after this many days in a row. */
export const daysToNext = (streak: number): number => DAYS_TO_EARN - (streak % DAYS_TO_EARN);

/** What a streak can earn. */
export type Reward = 'parachute' | 'shield';

/** What the Done page says about it, or null if nothing was earned. */
export const earnedText = (earned: Reward[]): string | null =>
  earned.length > 0
    ? `You earned ${earned.map((one) => `a ${one}`).join(' and ')} for ${DAYS_TO_EARN} days in a row`
    : null;

/** Whether the day that made the streak this long earns one more. */
export const earnsOne = (streak: number, held: number): boolean =>
  streak > 0 && streak % DAYS_TO_EARN === 0 && held < MAX_HELD;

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

/** How to get the next one, for the Lock page when none is left. */
export function nextText({ daysToNext, nextRefill }: { daysToNext: number; nextRefill: string }) {
  const days = `${daysToNext} more ${daysToNext === 1 ? 'day' : 'days'}`;
  return `Next one: ${days} in a row, or ${shortDate(nextRefill)}`;
}
