// Rules for the Tower: floors, streak, totals and the last 7 days. Days are text, for example 2027-01-05.
import { monthName } from './parachutes';
import { localDay } from './sessions';

const WEEK = 7;
const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

/** One floor. The label is short, spoken is for screen readers. */
export interface Floor {
  number: number;
  day: string;
  label: string;
  spoken: string;
}

/** One day in the chart. */
export interface ChartDay {
  day: string;
  letter: string;
  minutes: number;
  spoken: string;
}

/** A number and the small text that belongs to it. */
export interface NumberText {
  value: string;
  unit: string;
}

const parts = (day: string): [number, number, number] => {
  const [year = 0, month = 1, date = 1] = day.split('-').map(Number);
  return [year, month, date];
};

/** Moves by calendar days. Counting 24 hours would go wrong when the clock changes in spring or autumn. */
function daysBefore(day: string, count: number): string {
  const [year, month, date] = parts(day);
  return localDay(new Date(year, month - 1, date - count));
}

/** The floors, newest first. The first day ever is Floor 1. */
export function buildFloors(days: string[], today: string): Floor[] {
  const thisYear = parts(today)[0];
  return [...days]
    .sort()
    .map((day, index) => {
      const [year, month, date] = parts(day);
      const end = year === thisYear ? '' : ` ${year}`;
      const name = monthName(month);
      return {
        number: index + 1,
        day,
        label: `${date} ${name.slice(0, 3)}${end}`,
        spoken: `Floor ${index + 1}, ${date} ${name}${end}`,
      };
    })
    .reverse();
}

/** Days in a row with a floor. Today counts once it has one, and doesn't break the streak before that. */
export function streak(days: string[], today: string): number {
  const floors = new Set(days);
  let day = floors.has(today) ? today : daysBefore(today, 1);
  let count = 0;
  while (floors.has(day)) {
    count++;
    day = daysBefore(day, 1);
  }
  return count;
}

/** All time focused. */
export function totalText(seconds: number): NumberText {
  if (seconds < 3600) return { value: String(Math.floor(seconds / 60)), unit: 'min' };
  return { value: (Math.floor(seconds / 360) / 10).toFixed(1), unit: 'h' };
}

/** Finished sessions out of all that ended. */
export function sessionsText({ finished, all }: { finished: number; all: number }): NumberText {
  return { value: String(finished), unit: `of ${all}` };
}

/** A number of days in words. */
export function daysText(count: number): NumberText {
  return { value: String(count), unit: count === 1 ? 'day' : 'days' };
}

/** Today and the 6 days before it, oldest first. */
export function lastDays(secondsByDay: ReadonlyMap<string, number>, today: string): ChartDay[] {
  return Array.from({ length: WEEK }, (_, index) => {
    const day = daysBefore(today, WEEK - 1 - index);
    const [year, month, date] = parts(day);
    const weekday = WEEKDAYS[new Date(year, month - 1, date).getDay()] ?? '';
    const minutes = Math.floor((secondsByDay.get(day) ?? 0) / 60);
    return {
      day,
      letter: weekday.charAt(0),
      minutes,
      spoken: `${weekday}, ${minutes} ${minutes === 1 ? 'minute' : 'minutes'}`,
    };
  });
}

/** Minutes a day over the last 7 days, or since the first session if that is shorter. */
export function average(secondsByDay: ReadonlyMap<string, number>, today: string): number {
  const first = [...secondsByDay.keys()].sort()[0];
  if (!first) return 0;
  const counted = lastDays(secondsByDay, today).filter(({ day }) => day >= first);
  if (counted.length === 0) return 0;
  return Math.round(counted.reduce((sum, { minutes }) => sum + minutes, 0) / counted.length);
}

/** What the result page says about the floor of a finished session. */
export function floorText(built: { number: number } | null, isToday: boolean): string {
  if (built) return `Floor ${built.number} added to your Tower`;
  return `${isToday ? "Today's" : "That day's"} floor is already built`;
}

/** How tall each bar is, from 0 to 1. Compared with at least an hour, so one short session doesn't look huge. */
export function barHeights(days: ChartDay[]): number[] {
  const longest = Math.max(60, ...days.map(({ minutes }) => minutes));
  return days.map(({ minutes }) => minutes / longest);
}
