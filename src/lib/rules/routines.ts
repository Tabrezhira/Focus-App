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
function lengthOf({ start, end }: Pick<RoutineTimes, 'start' | 'end'>): number {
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

/** Why a draft can't be saved, or null. The id is left out for a new routine, which is switched on when saved. */
export function problemIn(
  draft: RoutineTimes,
  id: string | undefined,
  routines: readonly (RoutineDraft & { id: string; isActive: boolean })[],
): string | null {
  // Overlaps don't matter for a routine that is switched off.
  const isActive = id ? routines.find((one) => one.id === id)?.isActive : true;
  return problemWith(draft, isActive ? routines.filter((r) => r.isActive && r.id !== id) : []);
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

/** How long a routine locks, for example "1 h 30 min". */
export function shortLength(times: Pick<RoutineTimes, 'start' | 'end'>): string {
  const length = lengthOf(times);
  return [
    length >= 60 ? `${Math.floor(length / 60)} h` : '',
    length % 60 > 0 ? `${length % 60} min` : '',
  ]
    .filter(Boolean)
    .join(' ');
}

/** How long and when it locks, for example "Locks for 1 h 30 min, Monday to Friday". */
export function lengthText(times: RoutineTimes): string {
  const days = daysText(times.days);
  return `Locks for ${shortLength(times)}${days ? `, ${days}` : ''}`;
}

/** Start and end, for example "22:30 to 07:00 next day". */
export function timesText({ start, end }: RoutineTimes): string {
  return `${start} to ${end}${minuteOf(end) <= minuteOf(start) ? ' next day' : ''}`;
}

/** Minutes from one line of the time ruler to the next. */
const STEP = 5;

/** The last line of the time ruler, for 23:55. */
export const LAST_LINE = DAY / STEP - 1;

/** The line of a time, or the nearest one. */
export const lineOf = (time: string): number =>
  Math.min(LAST_LINE, Math.round(minuteOf(time) / STEP));

/** The time of a line, for example 09:05. */
export function timeOf(line: number): string {
  const minute = line * STEP;
  return [Math.floor(minute / 60), minute % 60].map((n) => String(n).padStart(2, '0')).join(':');
}

const HALF_HOURS = 48;

/** The 48 half hours of a day, true where the phone is locked. */
export function dayLine(times: Pick<RoutineTimes, 'start' | 'end'>): boolean[] {
  const start = minuteOf(times.start);
  const length = lengthOf(times);
  return Array.from({ length: HALF_HOURS }, (_, i) => {
    // From the start of the routine to this half hour. The day is a circle.
    const after = (i * 30 - start + DAY) % DAY;
    return after < length || after > DAY - 30;
  });
}

/** The routine that starts next. One that is switched off only if no other is on. */
export function nextRoutine<T extends RoutineTimes & { isActive: boolean }>(
  routines: readonly T[],
  now: Date,
): T | undefined {
  // Sunday is 0 on the phone, but the last day here.
  const minuteNow = ((now.getDay() + 6) % 7) * DAY + now.getHours() * 60 + now.getMinutes();
  const wait = ({ days, start }: T) =>
    Math.min(
      ...days.map((day) => {
        const until = ((day - 1) * DAY + minuteOf(start) - minuteNow + WEEK) % WEEK;
        // One that starts this very minute has started already.
        return until === 0 ? WEEK : until;
      }),
    );
  const active = routines.filter(({ isActive }) => isActive);
  return [...(active.length > 0 ? active : routines)].sort((a, b) => wait(a) - wait(b))[0];
}

/** Whether saving would change anything. */
export function isChanged(saved: RoutineDraft, draft: RoutineDraft): boolean {
  const text = ({ name, days, start, end }: RoutineDraft) =>
    JSON.stringify([cleanName(name), [...days].sort(), start, end]);
  return text(saved) !== text(draft);
}

/** The new list in the order of the old one, with new ones last. So a tab stays in its place while its time changes. */
export function keepOrder<T extends { id: string }>(before: readonly T[], now: readonly T[]): T[] {
  const placeOf = ({ id }: T) => {
    const place = before.findIndex((one) => one.id === id);
    return place < 0 ? before.length : place;
  };
  return [...now].sort((a, b) => placeOf(a) - placeOf(b));
}

/** How many places for routines there always are. */
export const PLACES = 3;

/** As long as the notice before a start, which a routine saved this late doesn't get. */
const SOON_MINUTES = 5;

/** True if a routine with these days and times would lock the phone within 5 minutes. */
export function startsSoon(times: Pick<RoutineTimes, 'days' | 'start'>, now: Date): boolean {
  const today = (now.getDay() + 6) % 7;
  const minute = today * DAY + now.getHours() * 60 + now.getMinutes() + now.getSeconds() / 60;
  return times.days.some((day) => {
    const start = (day - 1) * DAY + minuteOf(times.start);
    const left = (start - minute + WEEK) % WEEK;
    return left > 0 && left <= SOON_MINUTES;
  });
}

/**
 * What to do with the changes on the page. "soon" is saved only when the page is left on purpose, or the
 * phone could lock in the middle of making a routine. "stuck" can't be saved, so leaving asks first.
 */
export function saveState(page: {
  hasChanges: boolean;
  problem: string | null;
  willBeOn: boolean;
  isSoon: boolean;
}): 'saved' | 'stuck' | 'soon' | 'ready' {
  if (!page.hasChanges) return 'saved';
  if (page.problem) return 'stuck';
  return page.willBeOn && page.isSoon ? 'soon' : 'ready';
}
