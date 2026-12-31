// The streak with days that a shield saved, and which missed days get one.
import { describe, expect, it } from 'vitest';

import {
  currentRun,
  longestStreak,
  missedDays,
  savedText,
  squareRows,
  streak,
} from '@/lib/rules/streak';

const jan = (...days: number[]) => days.map((day) => `2027-01-${String(day).padStart(2, '0')}`);
const day = (n: number) => jan(n)[0] ?? '';

describe('streak', () => {
  it('counts days in a row up to today', () => expect(streak(jan(3, 4, 5), day(5))).toBe(3));

  it('stays while today is not over', () => expect(streak(jan(3, 4, 5), day(6))).toBe(3));

  it('is 0 after a missed day', () => expect(streak(jan(3, 4, 5), day(7))).toBe(0));

  it('starts again after a missed day', () => expect(streak(jan(1, 2, 4, 5), day(5))).toBe(2));

  it('is 0 without days', () => expect(streak([], day(5))).toBe(0));

  it('crosses months, years and a leap day', () => {
    expect(streak(['2026-12-30', '2026-12-31', '2027-01-01'], day(1))).toBe(3);
    expect(streak(['2028-02-28', '2028-02-29', '2028-03-01'], '2028-03-01')).toBe(3);
  });

  it('is not broken when the clock changes in spring or autumn', () => {
    // Every day of a year, so it covers the change in any time zone.
    const year = Array.from({ length: 365 }, (_, i) =>
      new Date(Date.UTC(2027, 0, 1 + i)).toISOString().slice(0, 10),
    );
    expect(streak(year, '2027-12-31')).toBe(365);
  });

  it('goes on over a saved day, but does not count it', () => {
    expect(streak(jan(3, 4, 5), day(7), jan(6))).toBe(3);
    expect(streak(jan(3, 4, 5, 7), day(7), jan(6))).toBe(4);
    expect(streak(jan(3, 4, 7), day(7), jan(5, 6))).toBe(3);
  });

  it('ends if a day after the saved one is missed too', () =>
    expect(streak(jan(3, 4), day(7), jan(5))).toBe(0));

  it('tells the first day and the saved days', () => {
    expect(currentRun(jan(1, 3, 4, 6), day(7), jan(5))).toEqual({
      count: 3,
      first: day(3),
      saved: jan(5),
    });
    expect(currentRun([], day(7), jan(5))).toEqual({ count: 0, first: null, saved: [] });
  });
});

describe('longest streak', () => {
  it('finds it anywhere in the past, over saved days too', () => {
    expect(longestStreak([], [])).toBe(0);
    expect(longestStreak(jan(1, 2, 3, 5, 6), [])).toBe(3);
    expect(longestStreak(jan(9, 1, 2, 3, 5, 6), jan(4))).toBe(5);
  });
});

describe('the days that shields save', () => {
  const save = (floors: string[], saved: string[], until: number, earned = jan(2)) =>
    missedDays({ days: floors, saved, earned, until: day(until) });

  it('are the oldest missed days, one for each shield', () => {
    expect(save(jan(3, 4), [], 5)).toEqual(jan(5));
    expect(save(jan(3, 4), [], 8)).toEqual(jan(5));
    expect(save(jan(3, 4), [], 8, jan(1, 2))).toEqual(jan(5, 6));
    expect(save(jan(3, 4), jan(5), 8, jan(1, 2))).toEqual(jan(6));
    expect(save(jan(3, 4), [], 6, jan(1, 2, 3))).toEqual(jan(5, 6));
  });

  it('are none without a shield, a streak or a missed day', () => {
    expect(save(jan(3, 4), [], 8, [])).toEqual([]);
    expect(save(jan(3, 4), jan(1), 8)).toEqual([]);
    expect(save([], [], 8)).toEqual([]);
    expect(save(jan(3, 4), [], 4)).toEqual([]);
    expect(save(jan(3, 4), [], 3)).toEqual([]);
  });

  it('ignore days that have not come yet, after the phone was set ahead', () =>
    expect(save(jan(3, 4, 20), [], 5)).toEqual(jan(5)));

  it('are never from before the shield was earned, also if the phone is set back', () => {
    expect(save(jan(7, 8, 10, 11), [], 9, jan(11))).toEqual([]);
    // The older shield is used first, so the newer one is left.
    expect(save(jan(7, 8, 10, 11), jan(3), 9, jan(2, 11))).toEqual([]);
  });
});

it('says which days were saved', () => {
  expect(savedText(jan(5))).toBe('A shield saved 5 January');
  expect(savedText(jan(5, 9, 12))).toBe('Shields saved 5 January, 9 January and 12 January');
});

describe('squares', () => {
  it('fills rows of 7 from the bottom', () => {
    expect(squareRows(0)).toEqual([]);
    expect(squareRows(7)).toEqual([7]);
    expect(squareRows(10)).toEqual([3, 7]);
  });

  it('shows 70 at most', () => {
    expect(squareRows(70)).toHaveLength(10);
    expect(squareRows(73)).toEqual([3, 7, 7, 7, 7, 7, 7, 7, 7, 7]);
  });
});
