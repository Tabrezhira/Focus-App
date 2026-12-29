// The rules for making a routine: length, overlaps, templates and texts.
import { describe, expect, it } from 'vitest';

import {
  cleanName,
  daysText,
  lengthText,
  problemWith,
  TEMPLATES,
  timesText,
  type RoutineTimes,
} from '@/lib/rules/routines';

const times = (days: number[], start: string, end: string): RoutineTimes => ({ days, start, end });
const work = { name: 'Deep Work Morning', ...times([1, 2, 3, 4, 5], '09:00', '11:00') };
const night = { name: 'Digital Sunset', ...times([7], '22:30', '07:00') };

describe('problems', () => {
  it('needs at least one day', () => {
    expect(problemWith(times([], '09:00', '11:00'), [])).toBe('Choose at least one day');
  });

  it.each([
    ['09:00', '09:14', 'Must be 15 minutes or longer'],
    ['09:00', '09:15', null],
    ['20:00', '08:00', null],
    ['20:00', '08:01', 'Must be 12 hours or shorter'],
    ['09:00', '08:00', 'Must be 12 hours or shorter'],
    ['09:00', '09:00', 'Must be 12 hours or shorter'],
    ['23:55', '00:05', 'Must be 15 minutes or longer'],
  ])('%s to %s: %s', (start, end, problem) => {
    expect(problemWith(times([1], start, end), [])).toBe(problem);
  });

  it('names the routine it overlaps', () => {
    expect(problemWith(times([3], '10:59', '12:00'), [work])).toBe('Overlaps Deep Work Morning');
    expect(problemWith(times([3], '08:00', '12:00'), [work])).toBe('Overlaps Deep Work Morning');
    expect(problemWith(times([3], '09:30', '10:00'), [work])).toBe('Overlaps Deep Work Morning');
  });

  it('allows another day, and starting at the minute another ends', () => {
    expect(problemWith(times([6, 7], '09:00', '11:00'), [work])).toBeNull();
    expect(problemWith(times([3], '11:00', '12:00'), [work])).toBeNull();
    expect(problemWith(times([3], '08:00', '09:00'), [work])).toBeNull();
  });

  it('sees overlaps past midnight, also from Sunday to Monday', () => {
    expect(problemWith(times([1], '06:30', '08:00'), [night])).toBe('Overlaps Digital Sunset');
    expect(problemWith(times([1], '07:00', '08:00'), [night])).toBeNull();
    const early = { name: 'Early', ...times([1], '06:30', '08:00') };
    expect(problemWith(night, [early])).toBe('Overlaps Early');
  });
});

describe('templates', () => {
  it('are the three from the mockup, valid, and work together', () => {
    expect(TEMPLATES.map((t) => [t.name, t.days.join(''), t.start, t.end])).toEqual([
      ['Study Sprint', '135', '15:00', '16:30'],
      ['Deep Work Morning', '12345', '09:00', '11:00'],
      ['Digital Sunset', '1234567', '22:30', '07:00'],
    ]);
    for (const one of TEMPLATES) {
      expect(
        problemWith(
          one,
          TEMPLATES.filter((other) => other !== one),
        ),
      ).toBeNull();
    }
  });
});

describe('texts', () => {
  it('gives an empty name a default and shortens a long one', () => {
    expect(cleanName('  ')).toBe('Focus Block');
    expect(cleanName(' Evening\n Reading ')).toBe('Evening Reading');
    expect(cleanName('x'.repeat(50))).toHaveLength(40);
  });

  it.each([
    [[1, 2, 3, 4, 5], 'Monday to Friday'],
    [[1, 2, 3, 4, 5, 6, 7], 'every day'],
    [[7, 1, 2, 3, 4], 'Sunday to Thursday'],
    [[5, 3, 1], 'Monday, Wednesday and Friday'],
    [[6, 7], 'Saturday and Sunday'],
    [[7, 1], 'Monday and Sunday'],
    [[2], 'Tuesday'],
    [[1, 2, 3, 5], 'Monday, Tuesday, Wednesday and Friday'],
  ])('days %j are "%s"', (days, text) => {
    expect(daysText(days)).toBe(text);
  });

  it('says how long it locks and when', () => {
    expect(lengthText(times([1, 2, 3, 4, 5], '20:00', '21:30'))).toBe(
      'Locks for 1 h 30 min, Monday to Friday',
    );
    expect(lengthText(times([1], '22:00', '07:00'))).toBe('Locks for 9 h, Monday');
    expect(lengthText(times([], '20:00', '20:45'))).toBe('Locks for 45 min');
  });

  it('says when the end is on the next day', () => {
    expect(timesText(work)).toBe('09:00 to 11:00');
    expect(timesText(night)).toBe('22:30 to 07:00 next day');
  });
});
