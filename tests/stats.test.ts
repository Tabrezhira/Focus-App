// Stats, the Streak page and the Done page's numbers read from saved sessions, with a real database.
import { beforeEach, expect, it, vi } from 'vitest';

import { createStats } from '@/lib/api/stats-store';
import type { Db } from '@/lib/db/db';
import { periodOf } from '@/lib/rules/stats';
import { spokenWeek } from '@/lib/rules/streak';

import { testDb } from './helpers/test-db';

let db: Db;
let now: Date;
const sync = vi.fn();
const stats = () => createStats({ db, sync, now: () => now });
const sum = (seconds: number[]) => seconds.reduce((total, one) => total + one, 0);

/** Saves a session the way the session store does. */
function save(id: string, day: string, minutes: number, status = 'completed', time = '08:00') {
  db.run(
    `INSERT INTO focus_sessions (id, source, status, planned_minutes, focused_seconds, started_at, planned_end_at, local_date)
     VALUES (?, 'dial', ?, 60, ?, ?, ?, ?)`,
    [
      id,
      status,
      minutes * 60,
      new Date(`${day}T${time}:00`).toISOString(),
      new Date(`${day}T${time}:00`).toISOString(),
      day,
    ],
  );
  if (status === 'completed')
    db.run(
      'INSERT INTO tower_floors (floor_date, session_id) VALUES (?, ?) ON CONFLICT DO NOTHING',
      [day, id],
    );
}
const saveWithShield = (day: string) =>
  db.run("INSERT INTO shield_events (id, change, reason, saved_day) VALUES (?, -1, 'used', ?)", [
    day,
    day,
  ]);

beforeEach(() => {
  db = testDb();
  now = new Date(2027, 0, 6, 12);
  sync.mockReset();
});

it('is empty before the first lock', () => {
  expect(stats().chart(periodOf('day', '2027-01-06'))).toMatchObject({ total: 0, firstDay: null });
  expect(stats().streakPage()).toEqual({
    run: { count: 0, first: null, saved: [] },
    todayCounts: false,
    shields: 0,
    best: 0,
    total: 0,
    average: 0,
    longest: 0,
  });
});

it('shows a day, a month and a year that agree', () => {
  save('a', '2026-12-31', 60, 'completed', '23:30');
  save('b', '2027-01-06', 20, 'parachute');
  save('c', '2027-01-06', 10, 'interrupted', '09:00');
  save('d', '2027-01-06', 0, 'active', '10:00');
  const chart = (kind: 'day' | 'month' | 'year', day: string) => stats().chart(periodOf(kind, day));
  expect(chart('day', '2026-12-31').total).toBe(1800);
  // Started the day before, so it has to be read for this day too.
  expect(chart('day', '2027-01-01').seconds[0]).toBe(1800);
  expect(chart('day', '2027-01-06').seconds.slice(8, 11)).toEqual([1200, 600, 0]);
  expect(chart('month', '2026-12-01').total).toBe(1800);
  expect(chart('month', '2027-01-01').total).toBe(3600);
  expect(chart('year', '2027-01-01').total).toBe(3600);
  expect(chart('year', '2027-01-01').firstDay).toBe('2026-12-31');
});

it('gives the numbers of the Streak page', () => {
  save('a', '2026-12-28', 45);
  save('b', '2027-01-03', 45);
  save('c', '2027-01-05', 60, 'completed', '23:30');
  save('d', '2027-01-06', 60);
  saveWithShield('2027-01-04');
  for (const day of ['2026-12-01', '2026-12-08', '2026-12-15']) {
    db.run("INSERT INTO shield_events (id, change, reason, earned_on) VALUES (?, 1, 'streak', ?)", [
      `earned-${day}`,
      day,
    ]);
  }
  expect(stats().streakPage()).toEqual({
    run: { count: 3, first: '2027-01-03', saved: ['2027-01-04'] },
    todayCounts: true,
    shields: 2,
    // 60 minutes, and 30 more from the lock that started the evening before.
    best: 90 * 60,
    total: 210 * 60,
    // Over 10 days, from 28 December to 6 January.
    average: 21 * 60,
    longest: 3,
  });
});

it('gives the streak for the top of the pages', () => {
  save('a', '2027-01-03', 45);
  save('b', '2027-01-04', 45);
  expect(stats().streak()).toBe(0);
  saveWithShield('2027-01-05');
  expect(stats().streak()).toBe(2);
});

it('knows when today counts, also after midnight', () => {
  save('a', '2027-01-06', 45);
  expect(stats().streakPage()).toMatchObject({ todayCounts: true, run: { count: 1 } });
  now = new Date(2027, 0, 7, 0, 5);
  expect(stats().streakPage()).toMatchObject({ todayCounts: false, run: { count: 1 } });
});

it('saves waiting endings before it reads', () => {
  sync.mockImplementationOnce(() => save('late', '2027-01-06', 25));
  expect(stats().streakPage().total).toBe(1500);
  sync.mockImplementationOnce(() => save('later', '2027-01-06', 25));
  expect(stats().result('later').todayMinutes).toBe(50);
  sync.mockImplementationOnce(() => save('last', '2027-01-06', 25));
  expect(stats().chart(periodOf('day', '2027-01-06')).total).toBe(4500);
});

it('says why a lock under 5 minutes does not count', () => {
  db.run(
    `INSERT INTO focus_sessions (id, source, status, planned_minutes, focused_seconds, started_at, planned_end_at, local_date)
     VALUES ('a', 'dial', 'completed', 4, 240, ?, ?, '2027-01-06')`,
    [new Date(2027, 0, 6, 8).toISOString(), new Date(2027, 0, 6, 8, 4).toISOString()],
  );
  expect(stats().result('a')).toMatchObject({
    todayMinutes: 4,
    streak: 0,
    note: 'Locks of 5 minutes or more count for your streak',
  });
  // Made longer during the lock, so it was long enough after all.
  db.run('UPDATE focus_sessions SET added_minutes = 15');
  expect(stats().result('a').note).toBeNull();
});

it('shows today, the streak and this week after a session', () => {
  // 6 January 2027 is a Wednesday, 3 January a Sunday.
  save('x', '2027-01-03', 45);
  save('a', '2027-01-05', 45);
  save('b', '2027-01-06', 45);
  save('c', '2027-01-06', 20, 'parachute');
  saveWithShield('2027-01-04');
  const result = stats().result('b');
  expect(result).toMatchObject({ todayMinutes: 65, streak: 3, note: null });
  expect(result.week.map(({ letter }) => letter).join('')).toBe('MTWTFSS');
  expect(result.week.map(({ counts }) => counts)).toEqual([
    false,
    true,
    true,
    false,
    false,
    false,
    false,
  ]);
  expect(result.week.map(({ isSaved }) => isSaved).indexOf(true)).toBe(0);
  expect(result.week.findIndex(({ isToday }) => isToday)).toBe(2);
  expect(spokenWeek(result.week)).toBe(
    'Days that count this week: Tuesday, Wednesday. Saved by a shield: Monday',
  );
});

it('starts the week on Monday, also on a Sunday', () => {
  now = new Date(2027, 0, 10, 12);
  const { week } = stats().result('none');
  expect(week[0]?.day).toBe('2027-01-04');
  expect(week[6]).toMatchObject({ day: '2027-01-10', isToday: true });
  expect(spokenWeek(week)).toBe('Days that count this week: none');
});

it('splits "today" at midnight, like Stats', () => {
  save('a', '2027-01-06', 60, 'completed', '23:30');
  now = new Date(2027, 0, 7, 0, 30);
  expect(stats().result('a')).toMatchObject({ todayMinutes: 30, streak: 1 });
});

it('reads years of locks quickly', () => {
  for (let i = 0; i < 1500; i++) {
    save(`s${i}`, new Date(Date.UTC(2027, 0, 6 - i)).toISOString().slice(0, 10), 60);
  }
  const started = performance.now();
  const page = stats().streakPage();
  expect(page).toMatchObject({ run: { count: 1500 }, longest: 1500, total: 1500 * 3600 });
  expect(sum(stats().chart(periodOf('year', '2026-01-01')).seconds)).toBe(365 * 3600);
  expect(performance.now() - started).toBeLessThan(500);
});

it('shows the focus time of a Pomodoro in the hours it happened, without the breaks', () => {
  save('a', '2027-01-06', 35, 'parachute', '10:40');
  db.run(
    "UPDATE focus_sessions SET source = 'pomodoro', focus_minutes = 25, break_minutes = 5, cycles = 2",
  );
  const { seconds, total } = stats().chart(periodOf('day', '2027-01-06'));
  // 10:40 to 11:00, 11:00 to 11:05, and 11:10 to 11:20.
  expect([seconds[10], seconds[11]]).toEqual([20 * 60, 15 * 60]);
  expect(total).toBe(35 * 60);
});
