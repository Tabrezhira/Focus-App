// Rules for choosing how long a lock takes: 1 minute to 12 hours.

/** Shortest lock. */
export const MIN_MINUTES = 1;

/** Longest lock. */
export const MAX_MINUTES = 720;

/** The end of the slider. Longer locks are set with Custom or the arrows. */
export const SLIDER_MAX = 180;

/** The lengths with their own card. */
export const PRESETS = [15, 45, 180] as const;

/** A card on the Start page. */
export type LengthCard = (typeof PRESETS)[number] | 'custom';

const two = (n: number) => String(n).padStart(2, '0');

/** Moves any wanted length to the nearest one that is allowed. */
export function setMinutes(wanted: number): number {
  return Math.min(MAX_MINUTES, Math.max(MIN_MINUTES, Math.round(wanted)));
}

/** The card that belongs to a length. */
export function cardFor(minutes: number): LengthCard {
  return PRESETS.find((preset) => preset === minutes) ?? 'custom';
}

/** The length from the Custom sheet, or null if it is 0:00. */
export function customLength(hours: number, minutes: number): number | null {
  const total = hours * 60 + minutes;
  return total === 0 ? null : setMinutes(total);
}

/** A length for the big numbers, for example 07:30. */
export function clockText(minutes: number): string {
  return `${two(Math.floor(minutes / 60))}:${two(minutes % 60)}`;
}

/** A length for the Custom card, for example 7:30. */
export function shortText(minutes: number): string {
  return `${Math.floor(minutes / 60)}:${two(minutes % 60)}`;
}

/** A length in words, for example 7 hours 30 minutes. */
export function spokenLength(minutes: number): string {
  const count = (n: number, unit: string) => (n === 0 ? [] : [`${n} ${unit}${n === 1 ? '' : 's'}`]);
  return [...count(Math.floor(minutes / 60), 'hour'), ...count(minutes % 60, 'minute')].join(' ');
}

const endOf = (now: Date, minutes: number) => new Date(now.getTime() + minutes * 60_000);

/** The time the phone would open again, for example 18:46. */
export function unlockTime(now: Date, minutes: number): string {
  const end = endOf(now, minutes);
  return `${two(end.getHours())}:${two(end.getMinutes())}`;
}

/** When the phone opens again, also if that is the next day. */
export function opensText(now: Date, minutes: number): string {
  const isToday = endOf(now, minutes).getDate() === now.getDate();
  return `Opens at ${unlockTime(now, minutes)}${isToday ? '' : ' tomorrow'}`;
}
