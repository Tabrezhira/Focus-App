// A session from start to end, with a real database and a pretend lock.
import { beforeEach, describe, expect, it } from 'vitest';

import type { Ending, RoutineStart } from '@/lib/api/lock-status';
import { createSessions, type LockForSessions } from '@/lib/api/session-store';
import type { Db } from '@/lib/db/db';
import { localDay } from '@/lib/rules/sessions';

import { testDb } from './helpers/test-db';

const minutes = (n: number) => n * 60_000;

/** Stands in for the phone's lock module, with the same promises: one lock, and endings kept until cleared. */
class FakeLock implements LockForSessions {
  running: { id: string; endsAt: number; planned: number } | null = null;
  endings: Ending[] = [];
  starts: RoutineStart[] = [];
  failStart = false;
  failClear = false;

  constructor(private readonly clock: { now: number }) {}

  start(id: string, planned: number) {
    if (this.failStart) throw new Error('no permission');
    if (this.running) throw new Error('A lock is already running');
    this.running = { id, endsAt: this.clock.now + minutes(planned), planned };
  }
  resume() {
    if (this.running && this.clock.now >= this.running.endsAt)
      this.end('completed', this.running.endsAt);
  }
  runningId() {
    return this.running?.id ?? null;
  }
  endWithParachute(id: string) {
    this.resume();
    if (this.running?.id !== id) return false;
    this.end('parachute');
    return true;
  }
  end(reason: Ending['reason'], endedAt = this.clock.now) {
    if (!this.running) throw new Error('nothing to end');
    const { id, endsAt, planned } = this.running;
    this.endings.push({ id, reason, focusedMs: minutes(planned) - (endsAt - endedAt), endedAt });
    this.running = null;
  }
  /** A routine starts by itself, also while the app is closed. */
  startRoutine(id: string, routineId: string, planned: number) {
    const { now } = this.clock;
    this.start(id, planned);
    this.starts.push({
      id,
      routineId,
      startedAt: now,
      durationMs: minutes(planned),
      suitcaseCount: 2,
      localDate: localDay(new Date(now)),
    });
  }
  listStarts() {
    return [...this.starts];
  }
  clearStart(id: string) {
    if (this.failClear) throw new Error('app stopped');
    this.starts = this.starts.filter((start) => start.id !== id);
  }
  listEndings() {
    return [...this.endings];
  }
  clearEnding(id: string) {
    if (this.failClear) throw new Error('app stopped');
    this.endings = this.endings.filter((ending) => ending.id !== id);
  }
}

let db: Db;
let clock: { now: number };
let lock: FakeLock;
let ids: number;
const open = () =>
  createSessions({ db, lock, now: () => new Date(clock.now), newId: () => `s${++ids}` });
let sessions: ReturnType<typeof open>;

const at = (month: number, day: number, hour = 12, minute = 0) =>
  new Date(2027, month - 1, day, hour, minute).getTime();
const rows = () =>
  db.all<{ status: string; focused_seconds: number; local_date: string }>(
    'SELECT status, focused_seconds, local_date FROM focus_sessions ORDER BY started_at',
  );
const floors = () =>
  db.all<{ floor_date: string }>('SELECT floor_date FROM tower_floors').map((f) => f.floor_date);

beforeEach(() => {
  db = testDb();
  clock = { now: at(1, 5) };
  lock = new FakeLock(clock);
  ids = 0;
  sessions = open();
});

describe('start', () => {
  it('saves an active session, starts the lock and remembers the length', () => {
    const session = sessions.start(60, 2);
    expect(session).toMatchObject({ id: 's1', status: 'active', plannedMinutes: 60 });
    expect(session.plannedEndAt.getTime()).toBe(at(1, 5, 13));
    expect(lock.running?.id).toBe('s1');
    expect(db.all('SELECT last_dial_minutes AS m FROM settings')).toEqual([{ m: 60 }]);
    expect(db.all('SELECT suitcase_count AS n FROM focus_sessions')).toEqual([{ n: 2 }]);
  });

  it.each([1, 720])('starts and remembers a lock of %d minutes', (length) => {
    expect(sessions.start(length, 0).plannedMinutes).toBe(length);
    expect(db.all('SELECT last_dial_minutes AS m FROM settings')).toEqual([{ m: length }]);
  });

  it('returns the same session when Start is tapped twice', () => {
    expect(sessions.start(45, 0).id).toBe(sessions.start(45, 0).id);
    expect(rows()).toHaveLength(1);
  });

  it('saves nothing if the lock cannot start', () => {
    lock.failStart = true;
    expect(() => sessions.start(45, 0)).toThrow('no permission');
    expect(rows()).toHaveLength(0);
    expect(db.all('SELECT last_dial_minutes AS m FROM settings')).toEqual([{ m: 45 }]);
  });

  it('takes 1 minute to 12 hours and nothing else', () => {
    for (const length of [0, 7.5, 721]) expect(() => sessions.start(length, 0)).toThrow();
    expect(lock.running).toBeNull();
  });

  it('removes a session if the app stopped before the lock started', () => {
    sessions.start(45, 0);
    lock.running = null;
    expect(open().active()).toBeNull();
    expect(rows()).toHaveLength(0);
  });
});

describe('ending', () => {
  it('completes: all planned time counts and the floor is saved', () => {
    sessions.start(45, 0);
    clock.now += minutes(200);
    expect(sessions.active()).toBeNull();
    expect(rows()).toEqual([
      { status: 'completed', focused_seconds: 2700, local_date: '2027-01-05' },
    ]);
    expect(floors()).toEqual(['2027-01-05']);
    expect(lock.endings).toEqual([]);
  });

  it('is saved once when the app opens after the timer ended', () => {
    sessions.start(45, 0);
    clock.now += minutes(45);
    lock.resume();
    const reopened = open();
    reopened.sync();
    reopened.sync();
    expect(reopened.get('s1')).toMatchObject({ status: 'completed', focusedSeconds: 2700 });
    expect(floors()).toHaveLength(1);
  });

  it('is saved once if the app stops before the lock forgets the ending', () => {
    sessions.start(45, 0);
    clock.now += minutes(20);
    lock.failClear = true;
    expect(() => sessions.useParachute()).toThrow('app stopped');
    lock.failClear = false;
    const reopened = open();
    reopened.sync();
    expect(lock.endings).toEqual([]);
    expect(rows()).toEqual([
      { status: 'parachute', focused_seconds: 1200, local_date: '2027-01-05' },
    ]);
    expect(reopened.parachutes().held).toBe(0);
  });

  it('saves session, floor and parachute together or not at all', () => {
    sessions.start(45, 0);
    clock.now += minutes(45);
    db.exec(
      "CREATE TRIGGER broken BEFORE INSERT ON tower_floors BEGIN SELECT RAISE(ABORT, 'disk full'); END",
    );
    expect(() => sessions.sync()).toThrow('disk full');
    expect(rows()[0]?.status).toBe('active');
    expect(lock.endings).toHaveLength(1);
    db.exec('DROP TRIGGER broken');
    sessions.sync();
    expect(rows()[0]?.status).toBe('completed');
    expect(floors()).toHaveLength(1);
  });

  it('interrupted: the time so far counts, without a floor', () => {
    sessions.start(45, 0);
    clock.now += minutes(10);
    lock.end('interrupted');
    sessions.sync();
    expect(rows()).toEqual([
      { status: 'interrupted', focused_seconds: 600, local_date: '2027-01-05' },
    ]);
    expect(floors()).toEqual([]);
    expect(sessions.parachutes().held).toBe(1);
  });

  it('hands over an ended session once, so its result shows once', () => {
    sessions.start(5, 0);
    expect(sessions.takeEnded()).toBeNull();
    clock.now += minutes(5);
    sessions.parachutes();
    expect(sessions.takeEnded()).toMatchObject({ id: 's1', status: 'completed' });
    expect(sessions.takeEnded()).toBeNull();
    expect(open().takeEnded()).toBeNull();
  });

  it('hands over a session that ended while the app was closed', () => {
    sessions.start(5, 0);
    clock.now += minutes(5);
    lock.resume();
    expect(open().takeEnded()).toMatchObject({ id: 's1', status: 'completed' });
  });

  it('finishes a lock under 5 minutes without a floor', () => {
    sessions.start(4, 0);
    clock.now += minutes(4);
    sessions.sync();
    expect(rows()).toEqual([
      { status: 'completed', focused_seconds: 240, local_date: '2027-01-05' },
    ]);
    expect(floors()).toEqual([]);
  });

  it('gives one floor a day', () => {
    for (let i = 0; i < 3; i++) {
      sessions.start(5, 0);
      clock.now += minutes(6);
      sessions.sync();
    }
    expect(rows()).toHaveLength(3);
    expect(floors()).toEqual(['2027-01-05']);
  });

  it('counts for the day it started', () => {
    clock.now = at(1, 5, 23, 30);
    sessions.start(60, 0);
    clock.now += minutes(60);
    sessions.sync();
    expect(floors()).toEqual(['2027-01-05']);
  });
});

describe('parachutes', () => {
  const useOne = () => {
    sessions.start(45, 0);
    clock.now += minutes(20);
    return sessions.useParachute();
  };

  it('ends the lock early, with the time so far and no floor', () => {
    expect(useOne()).toMatchObject({ status: 'parachute', focusedSeconds: 1200 });
    expect(floors()).toEqual([]);
    expect(sessions.parachutes().held).toBe(0);
  });

  it('refuses when none is left, and the lock keeps running', () => {
    useOne();
    sessions.start(45, 0);
    expect(() => sessions.useParachute()).toThrow('No parachute left');
    expect(sessions.active()?.id).toBe('s2');
  });

  it('is not used if the timer ends at the same moment', () => {
    sessions.start(45, 0);
    clock.now += minutes(45);
    expect(sessions.useParachute()).toMatchObject({ status: 'completed' });
    expect(sessions.parachutes().held).toBe(1);
  });

  it('is not used without a lock', () => {
    expect(() => sessions.useParachute()).toThrow('No lock is running');
    expect(sessions.parachutes().held).toBe(1);
  });

  it('comes back on the 1st of the next month, once', () => {
    clock.now = at(1, 10);
    useOne();
    clock.now = at(1, 31, 23, 59);
    expect(sessions.parachutes().held).toBe(0);
    expect(sessions.parachutes().nextRefill).toBe('2027-02-01');
    clock.now = at(2, 1, 0, 1);
    expect(sessions.parachutes().held).toBe(1);
    expect(sessions.parachutes().held).toBe(1);
    clock.now = at(5, 20);
    expect(sessions.parachutes().held).toBe(1);
  });

  it('waits a month longer if it was still held on the 1st', () => {
    clock.now = at(2, 5);
    useOne();
    clock.now = at(2, 28);
    expect(sessions.parachutes().held).toBe(0);
    clock.now = at(3, 1);
    expect(sessions.parachutes().held).toBe(1);
  });

  it('counts the month it was used in, even if it is saved later', () => {
    clock.now = at(1, 31);
    sessions.start(45, 0);
    clock.now += minutes(20);
    lock.end('parachute');
    clock.now = at(2, 3);
    expect(open().parachutes().held).toBe(1);
  });
});

describe('locks started by a routine', () => {
  const saved = () =>
    db.all(
      `SELECT id, routine_id, source, status, planned_minutes, focused_seconds, suitcase_count, local_date
       FROM focus_sessions ORDER BY started_at`,
    );
  beforeEach(() => {
    db.run(
      `INSERT INTO routines (id, name, days, start_time, end_time)
       VALUES ('r1', 'Deep Work', '12345', '09:00', '11:00')`,
    );
  });

  it('shows a running one with its name', () => {
    clock.now = at(1, 5, 9);
    lock.startRoutine('a', 'r1', 120);
    expect(sessions.active()).toMatchObject({
      id: 'a',
      plannedMinutes: 120,
      routineName: 'Deep Work',
    });
    expect(sessions.active()?.plannedEndAt.getTime()).toBe(at(1, 5, 11));
    expect(lock.starts).toEqual([]);
  });

  it('has no routine name from the dial', () => {
    expect(sessions.start(45, 0).routineName).toBeNull();
  });

  it('saves all that ran while the app was closed, and shows the newest result', () => {
    for (const day of [5, 6, 7]) {
      clock.now = at(1, day, 9);
      lock.startRoutine(`d${day}`, 'r1', 120);
      clock.now = at(1, day, 11);
      lock.resume();
    }
    expect(open().takeEnded()).toMatchObject({ id: 'd7', status: 'completed' });
    expect(saved()).toHaveLength(3);
    expect(saved()[0]).toEqual({
      id: 'd5',
      routine_id: 'r1',
      source: 'routine',
      status: 'completed',
      planned_minutes: 120,
      focused_seconds: 7200,
      suitcase_count: 2,
      local_date: '2027-01-05',
    });
    expect(floors()).toEqual(['2027-01-05', '2027-01-06', '2027-01-07']);
  });

  it('counts an overnight one for the day it started', () => {
    clock.now = at(1, 5, 22, 30);
    lock.startRoutine('a', 'r1', 510);
    clock.now = at(1, 6, 7);
    sessions.sync();
    expect(floors()).toEqual(['2027-01-05']);
    expect(saved()).toMatchObject([{ focused_seconds: 510 * 60 }]);
  });

  it('counts a late start with the time that was left, to the nearest minute', () => {
    clock.now = at(1, 5, 10) + 20_000;
    lock.startRoutine('a', 'r1', 60);
    lock.starts = lock.starts.map((start) => ({ ...start, durationMs: minutes(60) - 20_000 }));
    expect(sessions.active()?.plannedMinutes).toBe(60);
  });

  it('is saved once if the app stops halfway', () => {
    lock.startRoutine('a', 'r1', 60);
    lock.failClear = true;
    expect(() => sessions.active()).toThrow('app stopped');
    lock.failClear = false;
    clock.now += minutes(60);
    open().sync();
    expect(saved()).toMatchObject([{ status: 'completed' }]);
  });

  it('keeps the session if its routine was deleted', () => {
    lock.startRoutine('a', 'gone', 60);
    expect(sessions.active()).toMatchObject({ id: 'a', routineName: null });
    expect(saved()).toMatchObject([{ routine_id: null, source: 'routine' }]);
  });

  it('can be left with a parachute', () => {
    lock.startRoutine('a', 'r1', 60);
    clock.now += minutes(20);
    expect(sessions.useParachute()).toMatchObject({ status: 'parachute', focusedSeconds: 1200 });
    expect(sessions.parachutes().held).toBe(0);
    expect(floors()).toEqual([]);
  });

  it('follows a dial session without mixing them up', () => {
    sessions.start(45, 0);
    clock.now += minutes(45);
    lock.resume();
    lock.startRoutine('a', 'r1', 60);
    expect(sessions.active()?.id).toBe('a');
    expect(saved()).toMatchObject([
      { source: 'dial', status: 'completed' },
      { source: 'routine', status: 'active' },
    ]);
  });
});
