// Rules for making a routine. When one starts is decided in the lock module, in RoutineRules.kt.

/** When a routine locks the phone. */
export interface RoutineTimes {
  /** Weekdays it starts, 1 is Monday. */
  days: number[];
  /** Local time, for example 09:00. */
  start: string;
  /** Local time. Earlier than the start means the next day. */
  end: string;
}

/** What the owner fills in. */
export interface RoutineDraft extends RoutineTimes {
  name: string;
}

const DAY = 24 * 60;
const WEEK = 7 * DAY;
const SHORTEST = 15;
const LONGEST = 12 * 60;

/** Longest name, in characters. */
export const LONGEST_NAME = 40;

/** The name of a routine that has none. */
export const DEFAULT_NAME = 'Focus Block';

const DAY_NAMES = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
] as const;

/** Ready-made routines, from the owner's mockup. Everything can be changed before saving. */
export const TEMPLATES: readonly RoutineDraft[] = [
  { name: 'Study Sprint', days: [1, 3, 5], start: '15:00', end: '16:30' },
  { name: 'Deep Work Morning', days: [1, 2, 3, 4, 5], start: '09:00', end: '11:00' },
  { name: 'Digital Sunset', days: [1, 2, 3, 4, 5, 6, 7], start: '22:30', end: '07:00' },
];

const minuteOf = (time: string): number => {
  const [hours = 0, minutes = 0] = time.split(':').map(Number);
  return hours * 60 + minutes;
};

/** Length in minutes. The same start and end is a whole day, which is too long to save. */
function lengthOf({ start, end }: RoutineTimes): number {
  const length = minuteOf(end) - minuteOf(start);
  return length > 0 ? length : length + DAY;
}

/** True if the two ever lock at the same minute of the week. The week is a circle: Sunday runs into Monday. */
function overlap(a: RoutineTimes, b: RoutineTimes): boolean {
  const startOf = (day: number, times: RoutineTimes) => (day - 1) * DAY + minuteOf(times.start);
  return a.days.some((dayA) =>
    b.days.some((dayB) => {
      const fromAToB = (startOf(dayB, b) - startOf(dayA, a) + WEEK) % WEEK;
      return fromAToB < lengthOf(a) || (WEEK - fromAToB) % WEEK < lengthOf(b);
    }),
  );
}

/** Why these times can't be used, or null if they can. The others are the routines that are switched on. */
export function problemWith(times: RoutineTimes, others: readonly RoutineDraft[]): string | null {
  if (times.days.length === 0) return 'Choose at least one day';
  if (lengthOf(times) < SHORTEST) return `Must be ${SHORTEST} minutes or longer`;
  if (lengthOf(times) > LONGEST) return `Must be ${LONGEST / 60} hours or shorter`;
  const other = others.find((routine) => overlap(times, routine));
  return other ? `Overlaps ${other.name}` : null;
}

/** The name to save: on one line, at most 40 characters, never empty. */
export function cleanName(name: string): string {
  const clean = name.replace(/\s+/g, ' ').trim().slice(0, LONGEST_NAME).trim();
  return clean || DEFAULT_NAME;
}

/** The weekdays in order, 1 is Monday. */
export const WEEK_DAYS = [1, 2, 3, 4, 5, 6, 7] as const;

/** The full name of a weekday, 1 is Monday. */
export function dayName(day: number): string {
  return DAY_NAMES[day - 1] ?? '';
}

/** The days in words, for example "Monday to Friday" or "Monday and Sunday". */
export function daysText(days: readonly number[]): string {
  const sorted = [...days].sort((a, b) => a - b);
  if (sorted.length === 7) return 'every day';
  const dayAfter = (day: number, steps: number) => ((day - 1 + steps) % 7) + 1;
  // Three or more days in a row, also over the weekend, for example Sunday to Thursday.
  const first = sorted.find((day) => sorted.every((_, i) => sorted.includes(dayAfter(day, i))));
  if (first && sorted.length >= 3) {
    return `${dayName(first)} to ${dayName(dayAfter(first, sorted.length - 1))}`;
  }
  const names = sorted.map(dayName);
  const last = names.pop() ?? '';
  return names.length > 0 ? `${names.join(', ')} and ${last}` : last;
}

/** How long and when it locks, for example "Locks for 1 h 30 min, Monday to Friday". */
export function lengthText(times: RoutineTimes): string {
  const length = lengthOf(times);
  const parts = [
    length >= 60 ? `${Math.floor(length / 60)} h` : '',
    length % 60 > 0 ? `${length % 60} min` : '',
  ];
  const days = daysText(times.days);
  return `Locks for ${parts.filter(Boolean).join(' ')}${days ? `, ${days}` : ''}`;
}

/** Start and end, for example "22:30 to 07:00 next day". */
export function timesText({ start, end }: RoutineTimes): string {
  return `${start} to ${end}${minuteOf(end) <= minuteOf(start) ? ' next day' : ''}`;
}
