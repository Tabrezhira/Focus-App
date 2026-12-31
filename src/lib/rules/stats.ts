// Rules for Stats: which hour, day or month focus time belongs to, and the texts. All times are the phone's local time.
import { addDays, dateOf } from './calendar';
import { spokenLength } from './length';
import { monthName, shortDate } from './parachutes';
import { localDay } from './sessions';

/** What one page of Stats covers. Its bars are hours, days or months. */
export type Kind = 'day' | 'month' | 'year';

/** One day, month or year. */
export interface Period {
  kind: Kind;
  /** Its first day, for example 2027-01-01. */
  first: string;
}

/** Focus time without a break. */
export interface Span {
  startedAt: Date;
  seconds: number;
}

/** The day, month or year that a day is in. */
export function periodOf(kind: Kind, day: string): Period {
  const first = { day, month: `${day.slice(0, 7)}-01`, year: `${day.slice(0, 4)}-01-01` }[kind];
  return { kind, first };
}

/** One period later or earlier. */
export function move({ kind, first }: Period, by: 1 | -1): Period {
  if (kind === 'day') return { kind, first: addDays(first, by) };
  const date = dateOf(first);
  if (kind === 'month') date.setMonth(date.getMonth() + by);
  else date.setFullYear(date.getFullYear() + by);
  return { kind, first: localDay(date) };
}

/** The last day of a period. */
export const lastDay = (period: Period): string => addDays(move(period, 1).first, -1);

interface Limits {
  /** The day of the first lock, or null before it. */
  firstDay: string | null;
  today: string;
}

/** Whether there is something to see that way. */
export function canGo(period: Period, by: 1 | -1, { firstDay, today }: Limits): boolean {
  const next = move(period, by);
  return by === 1 ? next.first <= today : firstDay !== null && lastDay(next) >= firstDay;
}

/** Cuts time at each full hour, and gives every piece the hour it started in. */
function eachHour(span: Span, add: (day: string, hour: number, seconds: number) => void): void {
  // On a whole second, so that all pieces are whole seconds and every total agrees.
  let from = Math.floor(span.startedAt.getTime() / 1000) * 1000;
  const end = from + span.seconds * 1000;
  while (from < end) {
    const at = new Date(from);
    const hour = at.getHours();
    // Through the calendar, so it stays right when the clock changes in spring or autumn.
    const next = new Date(at.getFullYear(), at.getMonth(), at.getDate(), hour + 1).getTime();
    const until = Math.min(end, next > from ? next : from + 3_600_000);
    add(localDay(at), hour, (until - from) / 1000);
    from = until;
  }
}

/** The seconds of each bar. Time outside the period is left out. */
export function timeIn(period: Period, spans: Span[]): number[] {
  const { kind, first } = period;
  const count = { day: 24, month: Number(lastDay(period).slice(8)), year: 12 }[kind];
  const bars = Array<number>(count).fill(0);
  for (const span of spans) {
    eachHour(span, (day, hour, seconds) => {
      if (periodOf(kind, day).first !== first) return;
      const bar = { day: hour, month: Number(day.slice(8)) - 1, year: Number(day.slice(5, 7)) - 1 };
      bars[bar[kind]] = (bars[bar[kind]] ?? 0) + seconds;
    });
  }
  return bars;
}

/** The seconds of each day that has any. */
export function secondsByDay(spans: Span[]): Map<string, number> {
  const days = new Map<string, number>();
  for (const span of spans) {
    eachHour(span, (day, _, seconds) => days.set(day, (days.get(day) ?? 0) + seconds));
  }
  return days;
}

/** What to open. Without a bar, the first one is chosen. */
interface Choice {
  period: Period;
  bar?: number;
}

/** The bar that is chosen first: now, or the longest one if the period is over. */
export function firstBar({ kind, first }: Period, seconds: number[], now: Date): number {
  if (periodOf(kind, localDay(now)).first !== first) {
    return Math.max(0, seconds.indexOf(Math.max(...seconds)));
  }
  return { day: now.getHours(), month: now.getDate() - 1, year: now.getMonth() }[kind];
}

/** The day a bar belongs to, or its first day. */
export function barDay({ kind, first }: Period, bar: number): string {
  if (kind === 'day') return first;
  if (kind === 'month') return addDays(first, bar);
  return `${first.slice(0, 4)}-${String(bar + 1).padStart(2, '0')}-01`;
}

/** A time for a screen reader. */
export const spokenTime = (seconds: number): string =>
  spokenLength(Math.floor(seconds / 60)) || '0 minutes';

/**
 * From one kind to another: the month or year that the chosen bar is in, or the day or month it stands for.
 * Without a bar, the first one is chosen as usual.
 */
export function switchTo(
  kind: Kind,
  from: Period,
  bar: number,
  { firstDay, today }: Limits,
): Choice {
  const day = barDay(from, bar);
  if (kind === 'year') return { period: periodOf(kind, day), bar: Number(day.slice(5, 7)) - 1 };
  if (kind === 'month' && from.kind === 'day') {
    return { period: periodOf(kind, day), bar: Number(day.slice(8)) - 1 };
  }
  // This month stands for today, and so does a day or month that hasn't come yet.
  const isThisMonth = from.kind === 'year' && day.slice(0, 7) === today.slice(0, 7);
  if (day > today || isThisMonth) return { period: periodOf(kind, today) };
  // Nothing can be seen before the first lock.
  return { period: periodOf(kind, firstDay && day < firstDay ? firstDay : day) };
}

/**
 * What to show when the page is opened again. If it showed now, it goes on with the clock.
 * Another bar of the same day stays chosen.
 */
export function goOn(period: Period, bar: number, before: Date, now: Date): Choice {
  const isNow = periodOf(period.kind, localDay(before)).first === period.first;
  const isSameDay = localDay(before) === localDay(now);
  if (!isNow || (isSameDay && bar !== firstBar(period, [], before))) return { period, bar };
  return { period: periodOf(period.kind, localDay(now)) };
}

/** What the chosen bar says, for example "15:00 · 25 min". */
export function barText(period: Period, bar: number, seconds: number) {
  const day = barDay(period, bar);
  const month = monthName(Number(day.slice(5, 7)));
  const hour = `${String(bar).padStart(2, '0')}:00`;
  const short = { day: hour, month: `${bar + 1} ${month.slice(0, 3)}`, year: month.slice(0, 3) };
  const long = { day: hour, month: shortDate(day), year: month };
  return {
    text: `${short[period.kind]} · ${Math.floor(seconds / 60)} min`,
    spoken: `${long[period.kind]}, ${spokenTime(seconds)}`,
  };
}

/** The name of a period, for example "Today" or "January 2027". */
export function periodText({ kind, first }: Period, today: string): string {
  const year = first.slice(0, 4);
  const month = monthName(Number(first.slice(5, 7)));
  if (kind === 'year') return year;
  if (kind === 'month') return `${month} ${year}`;
  if (first === today) return 'Today';
  if (first === addDays(today, -1)) return 'Yesterday';
  return `${Number(first.slice(8))} ${month.slice(0, 3)} ${year}`;
}

/** A time for a line of text, for example "1 h 45 min". */
export function totalText(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  if (hours === 0) return `${minutes} min`;
  return minutes % 60 === 0 ? `${hours} h` : `${hours} h ${minutes % 60} min`;
}

/** A time for a card, for example "21h 5m". */
export function compactTime(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  if (hours === 0) return `${minutes} min`;
  return minutes % 60 === 0 ? `${hours}h` : `${hours}h ${minutes % 60}m`;
}

/** How tall each bar is, from 0 to 1. The longest is compared with at least this many seconds. */
export function barHeights(seconds: number[], kind: Kind): number[] {
  // So one short lock doesn't look huge.
  const atLeast = { day: 1800, month: 3600, year: 3600 * 5 }[kind];
  const longest = Math.max(atLeast, ...seconds);
  return seconds.map((one) => one / longest);
}
