// The Tower's rules: floors, streak, totals, the last 7 days and the texts.
import { describe, expect, it } from 'vitest';

import {
  average,
  barHeights,
  buildFloors,
  lastDays,
  sessionsText,
  streak,
  totalText,
} from '@/lib/rules/tower';

const jan = (...days: number[]) => days.map((day) => `2027-01-${String(day).padStart(2, '0')}`);
const day = (n: number) => jan(n)[0] ?? '';

describe('floors', () => {
  it('numbers one floor per day, newest first', () => {
    expect(buildFloors(jan(4, 3, 6), day(6))).toEqual([
      { number: 3, day: day(6), label: '6 Jan', spoken: 'Floor 3, 6 January' },
      { number: 2, day: day(4), label: '4 Jan', spoken: 'Floor 2, 4 January' },
      { number: 1, day: day(3), label: '3 Jan', spoken: 'Floor 1, 3 January' },
    ]);
  });

  it('adds the year to floors from another year', () => {
    const [floor] = buildFloors(['2026-12-31'], day(6));
    expect(floor).toMatchObject({ label: '31 Dec 2026', spoken: 'Floor 1, 31 December 2026' });
  });
});

describe('streak', () => {
  it('counts days in a row up to today', () => expect(streak(jan(3, 4, 5), day(5))).toBe(3));

  it('stays while today is not over', () => expect(streak(jan(3, 4, 5), day(6))).toBe(3));

  it('is 0 after a missed day', () => expect(streak(jan(3, 4, 5), day(7))).toBe(0));

  it('starts again after a missed day', () => expect(streak(jan(1, 2, 4, 5), day(5))).toBe(2));

  it('is 0 without floors', () => expect(streak([], day(5))).toBe(0));

  it('crosses months, years and a leap day', () => {
    expect(streak(['2026-12-30', '2026-12-31', '2027-01-01'], day(1))).toBe(3);
    expect(streak(['2028-02-28', '2028-02-29', '2028-03-01'], '2028-03-01')).toBe(3);
  });

  it('is not broken when the clock changes in spring or autumn', () => {
    // Every day of a year, so it covers the change in any time zone.
    const year = Array.from({ length: 365 }, (_, i) => {
      const date = new Date(Date.UTC(2027, 0, 1 + i));
      return date.toISOString().slice(0, 10);
    });
    expect(streak(year, '2027-12-31')).toBe(365);
  });
});

describe('numbers', () => {
  it('shows the total in minutes under an hour, then in hours rounded down', () => {
    expect(totalText(0)).toEqual({ value: '0', unit: 'min' });
    expect(totalText(59 * 60 + 59)).toEqual({ value: '59', unit: 'min' });
    expect(totalText(65 * 60)).toEqual({ value: '1.0', unit: 'h' });
    expect(totalText(14.59 * 3600)).toEqual({ value: '14.5', unit: 'h' });
  });

  it('shows finished sessions and all of them', () =>
    expect(sessionsText({ finished: 19, all: 21 })).toEqual({ value: '19', unit: 'of 21' }));
});

describe('last 7 days', () => {
  const seconds = new Map([
    [day(1), 60 * 60],
    [day(5), 45 * 60],
    [day(6), 90 * 60 + 59],
  ]);

  it('ends with today and fills days without a session', () => {
    const days = lastDays(seconds, day(6));
    expect(days.map((d) => d.minutes)).toEqual([0, 60, 0, 0, 0, 45, 90]);
    // 6 January 2027 is a Wednesday.
    expect(days.map((d) => d.letter).join('')).toBe('TFSSMTW');
    expect(days.at(-1)?.spoken).toBe('Wednesday, 90 minutes');
    expect(days[0]?.spoken).toBe('Thursday, 0 minutes');
  });

  it('says 1 minute, not 1 minutes', () =>
    expect(lastDays(new Map([[day(6), 60]]), day(6)).at(-1)?.spoken).toBe('Wednesday, 1 minute'));

  it('averages 7 days when the first session is longer ago, days without one as 0', () => {
    const later = new Map([...seconds, [day(20), 70 * 60]]);
    expect(average(later, day(20))).toBe(10);
    expect(average(seconds, day(20))).toBe(0);
  });

  it('averages only the days since the first session in the first week', () => {
    expect(average(new Map([[day(5), 3600]]), day(6))).toBe(30);
    expect(average(new Map([[day(6), 3600]]), day(6))).toBe(60);
    // 60 + 45 + 90 minutes over 6 days.
    expect(average(seconds, day(6))).toBe(33);
  });

  it('is 0 before the first session', () => expect(average(new Map(), day(6))).toBe(0));

  it('leaves out sessions from a day that has not come yet', () => {
    // Possible if the phone's date was ahead for a while.
    expect(average(new Map([[day(9), 3600]]), day(6))).toBe(0);
  });
});

describe('chart bars', () => {
  it('makes the longest day the tallest', () => {
    const days = lastDays(
      new Map([
        [day(5), 60 * 60],
        [day(6), 120 * 60],
      ]),
      day(6),
    );
    expect(barHeights(days)).toEqual([0, 0, 0, 0, 0, 0.5, 1]);
  });

  it('keeps a week of only short sessions low', () =>
    expect(barHeights(lastDays(new Map([[day(6), 15 * 60]]), day(6))).at(-1)).toBe(0.25));

  it('is flat without sessions', () =>
    expect(barHeights(lastDays(new Map(), day(6)))).toEqual([0, 0, 0, 0, 0, 0, 0]));
});
