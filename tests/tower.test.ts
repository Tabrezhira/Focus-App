// The Tower read from saved sessions, with a real database.
import { beforeEach, expect, it, vi } from 'vitest';

import { createTower } from '@/lib/api/tower-store';
import type { Db } from '@/lib/db/db';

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
  expect(tower().after('a')).toMatchObject({
    title: 'Locks of 5 minutes or more count for your streak',
    newDay: null,
  });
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
  expect(tower().after('later')).not.toBeNull();
});

it('tells the first finished session of a day which floor it built', () => {
  save('a', '2027-01-05', 45);
  save('b', '2027-01-06', 45);
  expect(tower().after('b')).toEqual({
    title: 'Floor 2 added to your Tower',
    streak: 'Streak: 2 days',
    newDay: '2027-01-06',
  });
});

it('tells a later one that the floor is already built', () => {
  save('a', '2027-01-06', 45);
  save('b', '2027-01-06', 45);
  expect(tower().after('b')).toEqual({
    title: "Today's floor is already built",
    streak: 'Streak: 1 day',
    newDay: null,
  });
  now = new Date(2027, 0, 7, 0, 30);
  expect(tower().after('b')?.title).toBe("That day's floor is already built");
});

it('shows no floor after a parachute, an interruption or an unknown session', () => {
  save('a', '2027-01-06', 20, 'parachute');
  save('b', '2027-01-06', 20, 'interrupted');
  expect([tower().after('a'), tower().after('b'), tower().after('c')]).toEqual([null, null, null]);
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
