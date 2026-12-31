// The rules for making a routine: length, overlaps, templates and texts.
import { describe, expect, it } from 'vitest';

import {
  cleanName,
  dayLine,
  daysText,
  isChanged,
  lengthText,
  saveState,
  shortLength,
  startsSoon,
  lineOf,
  nextRoutine,
  problemWith,
  timeOf,
  TEMPLATES,
  timesText,
  type RoutineTimes,
  keepOrder,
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

describe('the ruler', () => {
  it('has a line for every 5 minutes', () => {
    expect(lineOf('00:00')).toBe(0);
    expect(lineOf('09:05')).toBe(109);
    expect(lineOf('23:55')).toBe(287);
    expect(timeOf(109)).toBe('09:05');
    expect(timeOf(287)).toBe('23:55');
  });

  it('shows an exact minute at the nearest line', () => {
    expect(lineOf('09:07')).toBe(109);
    expect(lineOf('09:08')).toBe(110);
    expect(lineOf('23:59')).toBe(287);
  });
});

describe('the line of the day', () => {
  const filled = (start: string, end: string) =>
    dayLine({ start, end }).flatMap((isOn, i) => (isOn ? [i] : []));

  it('fills the half hours that are locked', () => {
    expect(filled('09:00', '11:00')).toEqual([18, 19, 20, 21]);
    expect(filled('09:10', '09:40')).toEqual([18, 19]);
  });

  it('goes over midnight', () => {
    expect(filled('23:00', '01:00')).toEqual([0, 1, 46, 47]);
    expect(filled('23:00', '00:00')).toEqual([46, 47]);
  });
});

describe('the routine that is open first', () => {
  const routine = (id: string, days: number[], start: string, isActive = true) => ({
    id,
    isActive,
    ...times(days, start, '23:59'),
  });
  // 6 January 2027 is a Wednesday.
  const now = new Date(2027, 0, 6, 12, 0);

  it('is the one that starts next', () => {
    const list = [
      routine('a', [3], '09:00'),
      routine('b', [4], '08:00'),
      routine('c', [3], '12:01'),
    ];
    expect(nextRoutine(list, now)?.id).toBe('c');
    expect(nextRoutine(list.slice(0, 2), now)?.id).toBe('b');
    // Next week, not today.
    expect(nextRoutine(list.slice(0, 1), now)?.id).toBe('a');
  });

  it('is one that is switched off only if no other is on', () => {
    const off = routine('a', [3], '13:00', false);
    expect(nextRoutine([off, routine('b', [2], '09:00')], now)?.id).toBe('b');
    expect(nextRoutine([off], now)?.id).toBe('a');
    expect(nextRoutine([], now)).toBeUndefined();
  });
});

it('knows if something was changed, but not only the order of the days', () => {
  expect(isChanged(work, { ...work, days: [5, 4, 3, 2, 1] })).toBe(false);
  expect(isChanged(work, { ...work, days: [1] })).toBe(true);
  expect(isChanged(work, { ...work, end: '11:05' })).toBe(true);
  expect(isChanged(work, { ...work, name: 'Work' })).toBe(true);
  expect(isChanged(work, { ...work, name: ' Deep Work  Morning ' })).toBe(false);
});

it('keeps every tab in its place while times change, with a new one last', () => {
  const one = { id: 'a' };
  const two = { id: 'b' };
  const three = { id: 'c' };
  expect(keepOrder([one, two], [two, three, one])).toEqual([one, two, three]);
  expect(keepOrder([one, two, three], [three, one])).toEqual([one, three]);
});

it('says in a few words how long a routine locks', () => {
  expect(shortLength({ start: '08:25', end: '15:30' })).toBe('7 h 5 min');
  expect(shortLength({ start: '22:00', end: '07:00' })).toBe('9 h');
  expect(shortLength({ start: '20:00', end: '20:45' })).toBe('45 min');
});

describe('a routine that would start very soon', () => {
  // 1 January 2027 is a Friday.
  const at = (time: string) => new Date(`2027-01-01T${time}`);
  const evening = { days: [5], start: '20:00' };

  it('is soon in the last 5 minutes, and not from the start on', () => {
    expect(startsSoon(evening, at('19:54:59'))).toBe(false);
    expect(startsSoon(evening, at('19:55:00'))).toBe(true);
    expect(startsSoon(evening, at('19:59:59'))).toBe(true);
    expect(startsSoon(evening, at('20:00:00'))).toBe(false);
  });

  it('looks at the chosen days, also past midnight and past Sunday', () => {
    expect(startsSoon({ days: [4], start: '20:00' }, at('19:58:00'))).toBe(false);
    expect(startsSoon({ days: [6], start: '00:01' }, at('23:58:00'))).toBe(true);
    expect(startsSoon({ days: [1], start: '00:01' }, new Date('2027-01-03T23:58:00'))).toBe(true);
    expect(startsSoon({ days: [], start: '20:00' }, at('19:58:00'))).toBe(false);
  });

  it('is not saved by itself, but one that is off is', () => {
    const page = { hasChanges: true, problem: null, willBeOn: true, isSoon: true };
    expect(saveState(page)).toBe('soon');
    expect(saveState({ ...page, willBeOn: false })).toBe('ready');
    expect(saveState({ ...page, isSoon: false })).toBe('ready');
    expect(saveState({ ...page, problem: 'Choose at least one day' })).toBe('stuck');
    expect(saveState({ ...page, hasChanges: false })).toBe('saved');
  });
});
