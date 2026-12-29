// The dial, parachute and session rules.
import { describe, expect, it } from 'vitest';

import { minutesAt, setMinutes, stepOf, STEPS, unlockTime } from '@/lib/rules/dial';
import { nextRefillDay, refillMonth } from '@/lib/rules/parachutes';
import { localDay, sessionResult } from '@/lib/rules/sessions';
import { addApp, MAX_APPS } from '@/lib/rules/suitcase';

describe('dial', () => {
  it.each([
    [175 + 15, 180],
    [5 - 15, 5],
    [45 + 5, 50],
    [47.4, 45],
    [48, 50],
  ])('turns %d into %d minutes', (wanted, minutes) => {
    expect(setMinutes(wanted)).toBe(minutes);
  });

  it('has one tick for every length from 5 to 180', () => {
    expect(STEPS).toHaveLength(36);
    expect([STEPS[0], STEPS.at(-1)]).toEqual([5, 180]);
    expect(stepOf(45)).toBe(8);
  });

  it.each([
    [0, 5],
    [8 * 20, 45],
    [8 * 20 + 9, 45],
    [8 * 20 + 11, 50],
    [-50, 5],
    [99_999, 180],
  ])('reads %d dp of turning as %d minutes, with ticks 20 dp apart', (turned, minutes) => {
    expect(minutesAt(turned, 20)).toBe(minutes);
  });

  it('shows the unlock time', () => {
    expect(unlockTime(new Date(2027, 0, 5, 18, 1), 45)).toBe('18:46');
    expect(unlockTime(new Date(2027, 0, 5, 23, 30), 60)).toBe('00:30');
  });
});

describe('suitcase', () => {
  it('takes 4 apps and refuses a fifth', () => {
    const four = ['a', 'b', 'c', 'd'].reduce<string[]>((apps, app) => addApp(apps, app) ?? [], []);
    expect(four).toHaveLength(MAX_APPS);
    expect(addApp(four, 'e')).toBeNull();
  });

  it('does not pack the same app twice', () => {
    expect(addApp(['a'], 'a')).toEqual(['a']);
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
