// Rules for the streak: days in a row, and the shields that save a missed one. Days are text, for example 2027-01-05.
import { addDays, dateOf, weekdayOf } from './calendar';
import { shortDate } from './parachutes';

const WEEK = 7;

/** Most rows of squares on the Streak page. */
const MAX_ROWS = 10;

/** The streak that is going on now. */
export interface Run {
  /** Days with a lock that counts. */
  count: number;
  first: string | null;
  /** Days that a shield saved, oldest first. They are not counted. */
  saved: string[];
}

/** Walks back from a day until one that is neither counted nor saved. */
function walkBack(days: ReadonlySet<string>, saved: ReadonlySet<string>, from: string): Run {
  const run: Run = { count: 0, first: null, saved: [] };
  let waiting: string[] = [];
  for (let day = from; days.has(day) || saved.has(day); day = addDays(day, -1)) {
    if (days.has(day)) {
      run.count++;
      run.first = day;
      run.saved.unshift(...waiting);
      waiting = [];
    } else {
      waiting.unshift(day);
    }
  }
  return run;
}

/** The streak up to today. Today counts once it has a lock, and breaks nothing before that. */
export function currentRun(days: string[], today: string, saved: string[] = []): Run {
  const all = new Set(days);
  return walkBack(all, new Set(saved), all.has(today) ? today : addDays(today, -1));
}

/** Days in a row up to today. */
export const streak = (days: string[], today: string, saved: string[] = []): number =>
  currentRun(days, today, saved).count;

/** The most days in a row ever. */
export function longestStreak(days: string[], saved: string[]): number {
  const all = new Set(days);
  const bridges = new Set(saved);
  let longest = 0;
  let count = 0;
  let next = '';
  for (const day of [...new Set([...days, ...saved])].sort()) {
    if (day !== next) count = 0;
    if (all.has(day)) count++;
    else if (!bridges.has(day)) count = 0;
    longest = Math.max(longest, count);
    next = addDays(day, 1);
  }
  return longest;
}

interface Shields {
  days: string[];
  saved: string[];
  /** The days on which a shield was earned. */
  earned: string[];
  /** The last day that is over. */
  until: string;
}

/** The missed days that shields save now, the oldest first. */
export function missedDays({ days, saved, earned, until }: Shields): string[] {
  const missed: string[] = [];
  // The oldest shield is used first.
  for (const earnedOn of [...earned].sort().slice(saved.length)) {
    const all = [...saved, ...missed];
    // A day after "until" can be there if the phone's date was ahead for a while.
    const last = [...days, ...all]
      .filter((day) => day <= until)
      .sort()
      .at(-1);
    if (!last || last === until || streak(days, last, all) === 0) break;
    const day = addDays(last, 1);
    // Only if the phone's date was set back. A shield never repairs days from before it was earned.
    if (day <= earnedOn) break;
    missed.push(day);
  }
  return missed;
}

/** Which days of the streak were saved, for example "A shield saved 5 January". */
export function savedText(saved: string[]): string {
  const names = saved.map(shortDate);
  const last = names.pop() ?? '';
  return names.length > 0
    ? `Shields saved ${names.join(', ')} and ${last}`
    : `A shield saved ${last}`;
}

/** How many squares each row has, from top to bottom. The oldest days are at the bottom. */
export function squareRows(count: number): number[] {
  const rows = Array.from({ length: Math.floor(count / WEEK) }, () => WEEK);
  if (count % WEEK > 0) rows.unshift(count % WEEK);
  return rows.slice(0, MAX_ROWS);
}

/** One day of this week on the Done page. */
export interface WeekDay {
  day: string;
  letter: string;
  counts: boolean;
  /** Missed, but a shield saved the streak. */
  isSaved: boolean;
  isToday: boolean;
}

/** This week from Monday to Sunday, with the days that count for the streak. */
export function thisWeek(days: string[], today: string, saved: string[] = []): WeekDay[] {
  // Sunday is 0, but it is the last day of the week here.
  const sinceMonday = (dateOf(today).getDay() + 6) % WEEK;
  return Array.from({ length: WEEK }, (_, index) => {
    const day = addDays(today, index - sinceMonday);
    const counts = days.includes(day);
    return {
      day,
      letter: weekdayOf(day).charAt(0),
      counts,
      isSaved: !counts && saved.includes(day),
      isToday: day === today,
    };
  });
}

/** This week for a screen reader. */
export function spokenWeek(week: WeekDay[]): string {
  const names = (days: WeekDay[]) => days.map(({ day }) => weekdayOf(day)).join(', ');
  const saved = week.filter(({ isSaved }) => isSaved);
  const counted = names(week.filter(({ counts }) => counts)) || 'none';
  const end = saved.length > 0 ? `. Saved by a shield: ${names(saved)}` : '';
  return `Days that count this week: ${counted}${end}`;
}
