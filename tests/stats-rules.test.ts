// The rules for Stats: time split over hours, days and months, and the texts.
import { describe, expect, it } from 'vitest';

import {
  barDay,
  barText,
  canGo,
  compactTime,
  firstBar,
  goOn,
  move,
  periodOf,
  periodText,
  secondsByDay,
  switchTo,
  timeIn,
  totalText,
} from '@/lib/rules/stats';

const at = (month: number, day: number, hour = 0, minute = 0, year = 2027) =>
  new Date(year, month - 1, day, hour, minute);
const span = (startedAt: Date, minutes: number) => ({ startedAt, seconds: minutes * 60 });
const sum = (seconds: number[]) => seconds.reduce((total, one) => total + one, 0);

describe('periods', () => {
  it('has 24 hours, the days of the month, or 12 months', () => {
    const count = (kind: 'day' | 'month' | 'year', day: string) =>
      timeIn(periodOf(kind, day), []).length;
    expect(count('day', '2027-01-05')).toBe(24);
    expect(count('month', '2027-01-05')).toBe(31);
    expect(count('month', '2028-02-10')).toBe(29);
    expect(count('year', '2027-01-05')).toBe(12);
  });

  it('starts on the first day of the month or year', () => {
    expect(periodOf('day', '2027-03-05').first).toBe('2027-03-05');
    expect(periodOf('month', '2027-03-05').first).toBe('2027-03-01');
    expect(periodOf('year', '2027-03-05').first).toBe('2027-01-01');
  });

  it('moves one at a time, over the end of a year', () => {
    expect(move(periodOf('day', '2027-01-01'), -1).first).toBe('2026-12-31');
    expect(move(periodOf('month', '2027-01-31'), -1).first).toBe('2026-12-01');
    expect(move(periodOf('month', '2026-12-31'), 1).first).toBe('2027-01-01');
    expect(move(periodOf('year', '2027-05-05'), -1).first).toBe('2026-01-01');
  });

  it('goes from the first lock to today', () => {
    const limits = { firstDay: '2026-12-30', today: '2027-01-02' };
    const go = (kind: 'day' | 'month' | 'year', day: string, by: 1 | -1) =>
      canGo(periodOf(kind, day), by, limits);
    expect(go('day', '2027-01-02', 1)).toBe(false);
    expect(go('day', '2027-01-01', 1)).toBe(true);
    expect(go('day', '2026-12-31', -1)).toBe(true);
    expect(go('day', '2026-12-30', -1)).toBe(false);
    expect(go('month', '2027-01-02', -1)).toBe(true);
    expect(go('month', '2026-12-02', -1)).toBe(false);
    expect(go('year', '2027-01-02', 1)).toBe(false);
    expect(canGo(periodOf('day', '2027-01-02'), -1, { firstDay: null, today: '2027-01-02' })).toBe(
      false,
    );
  });
});

describe('time', () => {
  it('goes to the hours it happened in', () => {
    const day = timeIn(periodOf('day', '2027-01-05'), [
      span(at(1, 5, 9, 30), 45),
      span(at(1, 5, 9, 0), 10),
    ]);
    expect(day[9]).toBe(40 * 60);
    expect(day[10]).toBe(15 * 60);
    expect(sum(day)).toBe(55 * 60);
  });

  it('is split over midnight, also at the end of a month and year', () => {
    const late = [span(at(12, 31, 23, 30, 2026), 60)];
    expect(timeIn(periodOf('day', '2026-12-31'), late)[23]).toBe(1800);
    expect(timeIn(periodOf('day', '2027-01-01'), late)[0]).toBe(1800);
    expect(timeIn(periodOf('month', '2026-12-01'), late)[30]).toBe(1800);
    expect(timeIn(periodOf('year', '2026-12-01'), late)[11]).toBe(1800);
    expect(timeIn(periodOf('year', '2027-12-01'), late)[0]).toBe(1800);
    expect([...secondsByDay(late)]).toEqual([
      ['2026-12-31', 1800],
      ['2027-01-01', 1800],
    ]);
  });

  it('agrees between day, month and year, all year and also when the clock changes', () => {
    const spans = Array.from({ length: 365 }, (_, i) => span(at(1, 1 + i, 20, 17), 400));
    const year = timeIn(periodOf('year', '2027-01-01'), spans);
    for (let month = 0; month < 12; month++) {
      const first = `2027-${String(month + 1).padStart(2, '0')}-01`;
      const days = timeIn(periodOf('month', first), spans);
      expect(sum(days)).toBe(year[month]);
      days.forEach((seconds, i) => {
        const day = `${first.slice(0, 8)}${String(i + 1).padStart(2, '0')}`;
        expect(sum(timeIn(periodOf('day', day), spans))).toBe(seconds);
      });
    }
  });

  it('agrees also for locks that start in the middle of a second', () => {
    const lock = [{ startedAt: new Date(2027, 0, 5, 9, 59, 59, 600), seconds: 90 }];
    const hours = timeIn(periodOf('day', '2027-01-05'), lock);
    expect(hours.every(Number.isInteger)).toBe(true);
    expect(sum(hours)).toBe(90);
  });

  it('leaves out locks without any time', () =>
    expect([...secondsByDay([span(at(1, 5), 0)])]).toEqual([]));
});

describe('the chosen bar', () => {
  const now = at(1, 5, 15, 20);

  it('is now, or the longest one of another time', () => {
    const none = Array<number>(24).fill(0);
    expect(firstBar(periodOf('day', '2027-01-05'), none, now)).toBe(15);
    expect(firstBar(periodOf('month', '2027-01-05'), none, now)).toBe(4);
    expect(firstBar(periodOf('year', '2027-01-05'), none, now)).toBe(0);
    expect(firstBar(periodOf('day', '2027-01-04'), [0, 5, 9, 9], now)).toBe(2);
    expect(firstBar(periodOf('day', '2027-01-04'), none, now)).toBe(0);
  });

  it('belongs to a day, to open that day or month', () => {
    expect(barDay(periodOf('day', '2027-01-05'), 15)).toBe('2027-01-05');
    expect(barDay(periodOf('month', '2027-02-01'), 27)).toBe('2027-02-28');
    expect(barDay(periodOf('year', '2027-02-01'), 11)).toBe('2027-12-01');
  });

  it('is kept when a longer time is opened, and opened when a shorter one is', () => {
    const today = '2027-03-05';
    const limits = { firstDay: '2025-06-01', today };
    const from = (kind: 'day' | 'month' | 'year', day: string) => periodOf(kind, day);
    expect(switchTo('month', from('day', '2027-02-10'), 15, limits)).toEqual({
      period: from('month', '2027-02-01'),
      bar: 9,
    });
    expect(switchTo('year', from('day', '2026-02-10'), 15, limits)).toEqual({
      period: from('year', '2026-01-01'),
      bar: 1,
    });
    expect(switchTo('year', from('month', '2027-02-10'), 15, limits).bar).toBe(1);
    expect(switchTo('day', from('month', '2027-02-10'), 15, limits)).toEqual({
      period: from('day', '2027-02-16'),
    });
    expect(switchTo('month', from('year', '2026-01-01'), 11, limits).period.first).toBe(
      '2026-12-01',
    );
    // Now, or not come yet.
    expect(switchTo('day', from('year', '2027-01-01'), 2, limits).period.first).toBe(today);
    expect(switchTo('day', from('year', '2027-01-01'), 8, limits).period.first).toBe(today);
    expect(switchTo('month', from('year', '2027-01-01'), 8, limits).period.first).toBe(
      '2027-03-01',
    );
  });

  it('never opens a time before the first lock', () => {
    const limits = { firstDay: '2026-12-22', today: '2027-01-15' };
    const year = periodOf('year', '2026-06-01');
    expect(switchTo('day', year, 11, limits).period.first).toBe('2026-12-22');
    expect(switchTo('month', year, 0, limits).period.first).toBe('2026-12-01');
    expect(switchTo('day', periodOf('month', '2026-12-01'), 2, limits).period.first).toBe(
      '2026-12-22',
    );
    const none = { firstDay: null, today: '2027-01-15' };
    expect(switchTo('day', periodOf('year', '2027-01-01'), 0, none).period.first).toBe(
      '2027-01-15',
    );
  });

  it('goes on with the clock, but only from now', () => {
    const evening = new Date(2027, 0, 15, 21, 30);
    const later = new Date(2027, 0, 15, 22, 10);
    const morning = new Date(2027, 0, 16, 8);
    const today = periodOf('day', '2027-01-15');
    const past = periodOf('day', '2027-01-10');
    expect(goOn(today, 21, evening, later)).toEqual({ period: today });
    // A chosen hour stays, but not until the next day.
    expect(goOn(today, 9, evening, later)).toEqual({ period: today, bar: 9 });
    expect(goOn(today, 9, evening, morning)).toEqual({ period: periodOf('day', '2027-01-16') });
    expect(goOn(past, 9, evening, morning)).toEqual({ period: past, bar: 9 });
  });

  it('says what it is', () => {
    expect(barText(periodOf('day', '2027-01-05'), 15, 25 * 60)).toEqual({
      text: '15:00 · 25 min',
      spoken: '15:00, 25 minutes',
    });
    expect(barText(periodOf('month', '2027-01-05'), 4, 60)).toEqual({
      text: '5 Jan · 1 min',
      spoken: '5 January, 1 minute',
    });
    expect(barText(periodOf('year', '2026-01-05'), 11, 541 * 60 + 59)).toEqual({
      text: 'Dec · 541 min',
      spoken: 'December, 9 hours 1 minute',
    });
    expect(barText(periodOf('day', '2027-01-05'), 0, 0).spoken).toBe('00:00, 0 minutes');
  });
});

describe('texts', () => {
  it('names the time that is shown', () => {
    const today = '2027-01-01';
    expect(periodText(periodOf('day', today), today)).toBe('Today');
    expect(periodText(periodOf('day', '2026-12-31'), today)).toBe('Yesterday');
    expect(periodText(periodOf('day', '2026-12-30'), today)).toBe('30 Dec 2026');
    expect(periodText(periodOf('month', today), today)).toBe('January 2027');
    expect(periodText(periodOf('year', today), today)).toBe('2027');
  });

  it('writes totals and card numbers', () => {
    expect(totalText(0)).toBe('0 min');
    expect(totalText(59 * 60 + 59)).toBe('59 min');
    expect(totalText(105 * 60)).toBe('1 h 45 min');
    expect(totalText(7200)).toBe('2 h');
    expect(compactTime(74 * 60)).toBe('1h 14m');
    expect(compactTime(45 * 60)).toBe('45 min');
    expect(compactTime(21 * 3600)).toBe('21h');
  });
});
