// The Tower read from saved sessions, with a real database.
import { beforeEach, expect, it, vi } from 'vitest';

import { createTower } from '@/lib/api/tower-store';
import type { Db } from '@/lib/db/db';
import { spokenWeek } from '@/lib/rules/tower';

import { testDb } from './helpers/test-db';

let db: Db;
let now: Date;
const sync = vi.fn();
const tower = () => createTower({ db, sync, now: () => now });

/** Saves a session the way the session store does. */
function save(id: string, day: string, minutes: number, status = 'completed') {
  db.run(
    `INSERT INTO focus_sessions (id, source, status, planned_minutes, focused_seconds, started_at, planned_end_at, local_date)
     VALUES (?, 'dial', ?, 60, ?, ?, ?, ?)`,
    [id, status, minutes * 60, `${day}T08:00:00.000Z`, `${day}T09:00:00.000Z`, day],
  );
  if (status === 'completed')
    db.run(
      'INSERT INTO tower_floors (floor_date, session_id) VALUES (?, ?) ON CONFLICT DO NOTHING',
      [day, id],
    );
}

beforeEach(() => {
  db = testDb();
  now = new Date(2027, 0, 6, 12);
  sync.mockClear();
});

it('is empty before the first session', () => {
  expect(tower().read()).toMatchObject({
    floors: [],
    todayDone: false,
    streak: 0,
    total: { value: '0', unit: 'min' },
    sessions: { value: '0', unit: 'of 0' },
    average: 0,
  });
});

it('shows floors, streak, totals and days', () => {
  save('a', '2027-01-04', 45);
  save('b', '2027-01-05', 60);
  save('c', '2027-01-05', 30);
  save('d', '2027-01-06', 20, 'parachute');
  save('e', '2027-01-06', 10, 'interrupted');
  const read = tower().read();
  expect(read.floors.map((floor) => floor.number)).toEqual([2, 1]);
  expect(read).toMatchObject({
    todayDone: false,
    streak: 2,
    total: { value: '2.7', unit: 'h' },
    sessions: { value: '3', unit: 'of 5' },
    average: 55,
  });
  expect(read.days.map((d) => d.minutes)).toEqual([0, 0, 0, 0, 45, 90, 30]);
});

it('shows the time of a session that ended early, also without any floor', () => {
  save('a', '2027-01-06', 20, 'parachute');
  const read = tower().read();
  expect(read).toMatchObject({
    floors: [],
    total: { value: '20', unit: 'min' },
    sessions: { value: '0', unit: 'of 1' },
    average: 20,
  });
  expect(read.days.at(-1)?.minutes).toBe(20);
});

it('says why a lock under 5 minutes builds nothing', () => {
  db.run(
    `INSERT INTO focus_sessions (id, source, status, planned_minutes, focused_seconds, started_at, planned_end_at, local_date)
     VALUES ('a', 'dial', 'completed', 4, 240, '2027-01-06T08:00Z', '2027-01-06T08:04Z', '2027-01-06')`,
  );
  expect(tower().result('a')).toMatchObject({
    todayMinutes: 4,
    streak: 0,
    note: 'Locks of 5 minutes or more count for your streak',
    newDay: null,
  });
  // Made longer during the lock, so it was long enough after all.
  db.run('UPDATE focus_sessions SET added_minutes = 15');
  expect(tower().result('a').note).toBeNull();
});

it('gives the streak for the top of the pages', () => {
  save('a', '2027-01-04', 45);
  save('b', '2027-01-05', 45);
  expect(tower().streak()).toBe(2);
});

it('leaves out the running session', () => {
  save('a', '2027-01-06', 0, 'active');
  expect(tower().read()).toMatchObject({ floors: [], sessions: { unit: 'of 0' } });
});

it('knows when today has its floor, also after midnight', () => {
  save('a', '2027-01-06', 45);
  expect(tower().read()).toMatchObject({ todayDone: true, streak: 1 });
  now = new Date(2027, 0, 7, 0, 5);
  expect(tower().read()).toMatchObject({ todayDone: false, streak: 1 });
});

it('saves waiting endings before it reads', () => {
  sync.mockImplementationOnce(() => save('late', '2027-01-06', 25));
  expect(tower().read().floors).toHaveLength(1);
  sync.mockImplementationOnce(() => save('later', '2027-01-06', 25));
  expect(tower().result('later').todayMinutes).toBe(50);
});

it('shows today, the streak and this week after a session', () => {
  // 6 January 2027 is a Wednesday, 3 January a Sunday.
  save('x', '2027-01-03', 45);
  save('a', '2027-01-05', 45);
  save('b', '2027-01-06', 45);
  save('c', '2027-01-06', 20, 'parachute');
  const result = tower().result('b');
  expect(result).toMatchObject({ todayMinutes: 65, streak: 2, note: null, newDay: '2027-01-06' });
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
  expect(result.week.findIndex(({ isToday }) => isToday)).toBe(2);
  expect(spokenWeek(result.week)).toBe('Days that count this week: Tuesday, Wednesday');
  expect(tower().result('c').newDay).toBeNull();
});

it('starts the week on Monday, also on a Sunday', () => {
  now = new Date(2027, 0, 10, 12);
  const { week } = tower().result('none');
  expect(week[0]?.day).toBe('2027-01-04');
  expect(week[6]).toMatchObject({ day: '2027-01-10', isToday: true });
  expect(spokenWeek(week)).toBe('Days that count this week: none');
});

it('counts today by the calendar, also after midnight', () => {
  save('a', '2027-01-06', 45);
  now = new Date(2027, 0, 7, 0, 30);
  expect(tower().result('a')).toMatchObject({ todayMinutes: 0, streak: 1 });
});

it('says when the session earned a parachute', () => {
  save('a', '2027-01-06', 45);
  db.run(
    "INSERT INTO parachute_events (id, change, reason, session_id, earned_on) VALUES ('s', 1, 'streak', 'a', '2027-01-06')",
  );
  expect(tower().result('a').note).toBe('You earned a parachute for 7 days in a row');
});

it('reads 400 floors', () => {
  for (let i = 0; i < 400; i++) {
    const day = new Date(Date.UTC(2027, 0, 6 - i)).toISOString().slice(0, 10);
    save(`s${i}`, day, 60);
  }
  const read = tower().read();
  expect(read).toMatchObject({ streak: 400, total: { value: '400.0' } });
  expect(read.floors.at(-1)?.number).toBe(1);
});
