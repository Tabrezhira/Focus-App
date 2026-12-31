// The parachute, bag and session rules.
import { describe, expect, it } from 'vitest';

import { addApp, bagText, MAX_APPS, packedIn, parseBags } from '@/lib/rules/bags';
import {
  daysToNext,
  earnsParachute,
  MAX_HELD,
  nextRefillDay,
  nextText,
  refillMonth,
} from '@/lib/rules/parachutes';
import { localDay, sessionResult } from '@/lib/rules/sessions';

describe('bags', () => {
  it('takes 6 apps and refuses a seventh', () => {
    const six = [...'abcdef'].reduce<string[]>((apps, app) => addApp(apps, app) ?? [], []);
    expect(six).toHaveLength(MAX_APPS);
    expect(addApp(six, 'g')).toBeNull();
  });

  it('does not pack the same app twice', () => {
    expect(addApp(['a'], 'a')).toEqual(['a']);
  });

  it('reads the bags and gives the apps of the chosen one', () => {
    const bags = parseBags({ chosen: 2, bags: [['a'], ['a', 'b'], []] });
    expect(packedIn(bags)).toEqual(['a', 'b']);
    expect(() => parseBags({ chosen: 4, bags: [[], [], []] })).toThrow();
    expect(() => parseBags({ chosen: 1, bags: [[]] })).toThrow();
  });

  it('says which bag a lock uses, and what an empty one means', () => {
    expect(bagText(1, 4)).toBe('Bag 1, 4 apps');
    expect(bagText(3, 1)).toBe('Bag 3, 1 app');
    expect(bagText(2, 0)).toBe('Bag 2 is empty, so only Phone, Clock and Settings work');
  });
});

describe('parachutes for a streak', () => {
  it('come on every 7th day, while there is room', () => {
    expect([0, 6, 7, 8, 14].map((days) => earnsParachute(days, 1))).toEqual([
      false,
      false,
      true,
      false,
      true,
    ]);
    expect(earnsParachute(7, MAX_HELD)).toBe(false);
  });

  it('say how many days are left', () => {
    expect([0, 3, 6, 7].map(daysToNext)).toEqual([7, 4, 1, 7]);
    expect(nextText({ daysToNext: 4, nextRefill: '2027-02-01' })).toBe(
      'Next one: 4 more days in a row, or 1 February',
    );
    expect(nextText({ daysToNext: 1, nextRefill: '2027-02-01' })).toContain('1 more day in');
  });
});

describe('parachute refills', () => {
  const day = (month: number, date: number, year = 2027) => new Date(year, month - 1, date, 12);

  it('gives one on the 1st after it was used', () => {
    expect(refillMonth(0, day(1, 10), day(1, 31))).toBeNull();
    expect(refillMonth(0, day(1, 10), day(2, 1))).toBe('2027-02');
  });

  it('waits for the next month if one was still held on the 1st', () => {
    expect(refillMonth(1, day(1, 10), day(2, 1))).toBeNull();
    expect(refillMonth(0, day(2, 5), day(2, 28))).toBeNull();
    expect(refillMonth(0, day(2, 5), day(3, 1))).toBe('2027-03');
  });

  it('gives only one after several months, also over the new year', () => {
    expect(refillMonth(0, day(11, 3, 2026), day(2, 9))).toBe('2027-02');
  });

  it('gives nothing if the clock was moved back', () => {
    expect(refillMonth(0, day(3, 5), day(2, 20))).toBeNull();
  });

  it('shows the 1st of next month as the next refill', () => {
    expect(localDay(nextRefillDay(day(1, 31)))).toBe('2027-02-01');
    expect(localDay(nextRefillDay(day(12, 31)))).toBe('2028-01-01');
  });
});

describe('session results', () => {
  it('counts all planned time and earns a floor when the timer ends', () => {
    expect(sessionResult('completed', 45, 0)).toEqual({ focusedSeconds: 2700, earnsFloor: true });
  });

  it('earns a floor from 5 minutes, and counts the time of shorter ones', () => {
    expect(sessionResult('completed', 5, 0).earnsFloor).toBe(true);
    expect(sessionResult('completed', 4, 0)).toEqual({ focusedSeconds: 240, earnsFloor: false });
  });

  it.each(['parachute', 'interrupted'] as const)(
    'counts the time so far for %s, without a floor',
    (reason) => {
      expect(sessionResult(reason, 45, 1_200_400)).toEqual({
        focusedSeconds: 1200,
        earnsFloor: false,
      });
    },
  );

  it('never counts more than planned or less than nothing', () => {
    expect(sessionResult('interrupted', 5, 999_999_999).focusedSeconds).toBe(300);
    expect(sessionResult('interrupted', 5, -1).focusedSeconds).toBe(0);
  });

  it("uses the phone's own day, not the world day", () => {
    expect(localDay(new Date(2027, 0, 5, 23, 30))).toBe('2027-01-05');
    expect(localDay(new Date(2027, 0, 5, 0, 5))).toBe('2027-01-05');
  });
});
