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
