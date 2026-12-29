// Rules for the dial: 5 to 180 minutes, in steps of 5.

/** Shortest lock from the dial. */
export const MIN_MINUTES = 5;

/** Longest lock from the dial. */
export const MAX_MINUTES = 180;

const STEP = 5;

/** Moves any wanted length to the nearest one the dial allows. */
export function setMinutes(wanted: number): number {
  const stepped = Math.round(wanted / STEP) * STEP;
  return Math.min(MAX_MINUTES, Math.max(MIN_MINUTES, stepped));
}

/** Every length on the dial, one for each tick. */
export const STEPS: readonly number[] = Array.from(
  { length: (MAX_MINUTES - MIN_MINUTES) / STEP + 1 },
  (_, i) => MIN_MINUTES + i * STEP,
);

/** The tick that belongs to a length. The first tick is 0. */
export function stepOf(minutes: number): number {
  return (setMinutes(minutes) - MIN_MINUTES) / STEP;
}

/** The length under the needle after turning the dial this far, with ticks this far apart. */
export function minutesAt(turned: number, tickSpace: number): number {
  return setMinutes(MIN_MINUTES + Math.round(turned / tickSpace) * STEP);
}

/** The time the phone would open again, for example 18:46. */
export function unlockTime(now: Date, minutes: number): string {
  const end = new Date(now.getTime() + minutes * 60_000);
  return [end.getHours(), end.getMinutes()].map((n) => String(n).padStart(2, '0')).join(':');
}
