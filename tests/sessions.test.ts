// A session from start to end, with a real database and a pretend lock.
import { beforeEach, describe, expect, it } from 'vitest';

import type { Ending, RoutineStart } from '@/lib/api/lock-status';
import { createDays } from '@/lib/api/days';
import { createSessions, type LockForSessions } from '@/lib/api/session-store';
import type { Db } from '@/lib/db/db';
import { totalMinutes, type Pomodoro } from '@/lib/rules/pomodoro';
import { localDay } from '@/lib/rules/sessions';

import { testDb } from './helpers/test-db';

const minutes = (n: number) => n * 60_000;
const BAG = { number: 1, apps: 0 };

/** Stands in for the phone's lock module, with the same promises: one lock, and endings kept until cleared. */
class FakeLock implements LockForSessions {
  lock: {
    id: string;
    endsAt: number;
    planned: number;
    addedMinutes: number;
    pomodoro?: Pomodoro;
  } | null = null;
  endings: Ending[] = [];
  starts: RoutineStart[] = [];
  failStart = false;
  failClear = false;

  constructor(private readonly clock: { now: number }) {}

  start(id: string, planned: number) {
    if (this.failStart) throw new Error('no permission');
    if (this.lock) throw new Error('A lock is already running');
    this.lock = { id, endsAt: this.clock.now + minutes(planned), planned, addedMinutes: 0 };
  }
  startPomodoro(id: string, pomodoro: Pomodoro) {
    this.start(id, totalMinutes(pomodoro));
    if (this.lock) this.lock.pomodoro = pomodoro;
  }
  resume() {
    if (this.lock && this.clock.now >= this.lock.endsAt) this.end('completed', this.lock.endsAt);
  }
  running() {
    return this.lock && { id: this.lock.id, addedMinutes: this.lock.addedMinutes };
  }
  extend(id: string) {
    this.resume();
    if (this.lock?.id !== id || this.lock.addedMinutes >= 60 || this.lock.pomodoro) return false;
    this.lock.endsAt += minutes(15);
    this.lock.addedMinutes += 15;
    return true;
  }
  endWithParachute(id: string) {
    this.resume();
    if (this.lock?.id !== id) return false;
    this.end('parachute');
    return true;
  }
  end(reason: Ending['reason'], endedAt = this.clock.now) {
    if (!this.lock) throw new Error('nothing to end');
    const { id, endsAt, planned, addedMinutes, pomodoro } = this.lock;
    const passed = minutes(planned + addedMinutes) - (endsAt - endedAt);
    const cycle = pomodoro ? minutes(pomodoro.focus + pomodoro.rest) : Infinity;
    const focus = pomodoro ? minutes(pomodoro.focus) : Infinity;
    // Like PomodoroRules.focusedMs: whole cycles, and then no more than one focus part.
    const focusedMs =
      (pomodoro ? Math.floor(passed / cycle) * focus : 0) + Math.min(focus, passed % cycle);
    this.endings.push({ id, reason, focusedMs, endedAt, addedMinutes });
    this.lock = null;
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
      bag: 2,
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
    const session = sessions.start(60, { number: 3, apps: 2 });
    expect(session).toMatchObject({ id: 's1', status: 'active', plannedMinutes: 60 });
    expect(session.plannedEndAt.getTime()).toBe(at(1, 5, 13));
    expect(lock.lock?.id).toBe('s1');
    expect(db.all('SELECT last_dial_minutes AS m FROM settings')).toEqual([{ m: 60 }]);
    expect(db.all('SELECT suitcase_count AS n, bag FROM focus_sessions')).toEqual([
      { n: 2, bag: 3 },
    ]);
  });

  it.each([1, 720])('starts and remembers a lock of %d minutes', (length) => {
    expect(sessions.start(length, BAG).plannedMinutes).toBe(length);
    expect(db.all('SELECT last_dial_minutes AS m FROM settings')).toEqual([{ m: length }]);
  });

  it('returns the same session when Start is tapped twice', () => {
    expect(sessions.start(45, BAG).id).toBe(sessions.start(45, BAG).id);
    expect(rows()).toHaveLength(1);
  });

  it('saves nothing if the lock cannot start', () => {
    lock.failStart = true;
    expect(() => sessions.start(45, BAG)).toThrow('no permission');
    expect(rows()).toHaveLength(0);
    expect(db.all('SELECT last_dial_minutes AS m FROM settings')).toEqual([{ m: 45 }]);
  });

  it('takes 1 minute to 12 hours and nothing else', () => {
    for (const length of [0, 7.5, 721]) expect(() => sessions.start(length, BAG)).toThrow();
    expect(lock.lock).toBeNull();
  });

  it('removes a session if the app stopped before the lock started', () => {
    sessions.start(45, BAG);
    lock.lock = null;
    expect(open().active()).toBeNull();
    expect(rows()).toHaveLength(0);
  });
});

describe('ending', () => {
  it('completes: all planned time counts and the floor is saved', () => {
    sessions.start(45, BAG);
    clock.now += minutes(200);
    expect(sessions.active()).toBeNull();
    expect(rows()).toEqual([
      { status: 'completed', focused_seconds: 2700, local_date: '2027-01-05' },
    ]);
    expect(floors()).toEqual(['2027-01-05']);
    expect(lock.endings).toEqual([]);
  });

  it('is saved once when the app opens after the timer ended', () => {
    sessions.start(45, BAG);
    clock.now += minutes(45);
    lock.resume();
    const reopened = open();
    reopened.sync();
    reopened.sync();
    expect(reopened.get('s1')).toMatchObject({ status: 'completed', focusedSeconds: 2700 });
    expect(floors()).toHaveLength(1);
  });

  it('is saved once if the app stops before the lock forgets the ending', () => {
    sessions.start(45, BAG);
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
    sessions.start(45, BAG);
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
    sessions.start(45, BAG);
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
    sessions.start(5, BAG);
    expect(sessions.takeEnded()).toBeNull();
    clock.now += minutes(5);
    sessions.parachutes();
    expect(sessions.takeEnded()).toMatchObject({ id: 's1', status: 'completed' });
    expect(sessions.takeEnded()).toBeNull();
    expect(open().takeEnded()).toBeNull();
  });

  it('hands over a session that ended while the app was closed', () => {
    sessions.start(5, BAG);
    clock.now += minutes(5);
    lock.resume();
    expect(open().takeEnded()).toMatchObject({ id: 's1', status: 'completed' });
  });

  it('finishes a lock under 5 minutes without a floor', () => {
    sessions.start(4, BAG);
    clock.now += minutes(4);
    sessions.sync();
    expect(rows()).toEqual([
      { status: 'completed', focused_seconds: 240, local_date: '2027-01-05' },
    ]);
    expect(floors()).toEqual([]);
  });

  it('gives one floor a day', () => {
    for (let i = 0; i < 3; i++) {
      sessions.start(5, BAG);
      clock.now += minutes(6);
      sessions.sync();
    }
    expect(rows()).toHaveLength(3);
    expect(floors()).toEqual(['2027-01-05']);
  });

  it('counts for the day it started', () => {
    clock.now = at(1, 5, 23, 30);
    sessions.start(60, BAG);
    clock.now += minutes(60);
    sessions.sync();
    expect(floors()).toEqual(['2027-01-05']);
  });
});

describe('parachutes', () => {
  const useOne = () => {
    sessions.start(45, BAG);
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
    sessions.start(45, BAG);
    expect(() => sessions.useParachute()).toThrow('No parachute left');
    expect(sessions.active()?.id).toBe('s2');
  });

  it('is not used if the timer ends at the same moment', () => {
    sessions.start(45, BAG);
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
    sessions.start(45, BAG);
    clock.now += minutes(20);
    lock.end('parachute');
    clock.now = at(2, 3);
    expect(open().parachutes().held).toBe(1);
  });
});

describe('15 more minutes', () => {
  const row = () =>
    db.all(
      'SELECT status, planned_minutes, added_minutes, focused_seconds, planned_end_at FROM focus_sessions',
    )[0];

  it('moves the end, up to 4 times', () => {
    sessions.start(45, BAG);
    for (const added of [15, 30, 45, 60]) {
      expect(sessions.extend()).toMatchObject({ addedMinutes: added, plannedMinutes: 45 });
    }
    expect(sessions.active()?.plannedEndAt.getTime()).toBe(at(1, 5, 12, 105));
    expect(() => sessions.extend()).toThrow();
    expect(lock.lock?.addedMinutes).toBe(60);
  });

  it('works for the longest lock', () => {
    sessions.start(720, BAG);
    for (let i = 0; i < 4; i++) sessions.extend();
    clock.now += minutes(780);
    sessions.sync();
    expect(row()).toMatchObject({ status: 'completed', focused_seconds: 780 * 60 });
  });

  it('counts all its time, also if the app was closed at the end', () => {
    sessions.start(45, BAG);
    sessions.extend();
    sessions.extend();
    clock.now += minutes(75);
    lock.resume();
    expect(open().takeEnded()).toMatchObject({ focusedSeconds: 75 * 60, addedMinutes: 30 });
  });

  it('is found again if the app stopped before saving it', () => {
    sessions.start(45, BAG);
    lock.extend('s1');
    const session = open().active();
    expect(session?.addedMinutes).toBe(15);
    expect(session?.plannedEndAt.getTime()).toBe(at(1, 5, 13));
    clock.now += minutes(50);
    lock.extend('s1');
    clock.now += minutes(25);
    lock.resume();
    open().sync();
    expect(row()).toMatchObject({
      added_minutes: 30,
      focused_seconds: 75 * 60,
      planned_end_at: new Date(at(1, 5, 13, 15)).toISOString(),
    });
  });

  it('lets a short lock count for the streak', () => {
    sessions.start(3, BAG);
    sessions.extend();
    clock.now += minutes(18);
    sessions.sync();
    expect(floors()).toEqual(['2027-01-05']);
  });

  it('changes nothing if the lock ends at the same moment', () => {
    sessions.start(45, BAG);
    clock.now += minutes(45);
    expect(sessions.extend()).toBeNull();
    expect(sessions.takeEnded()).toMatchObject({ status: 'completed', focusedSeconds: 2700 });
  });

  it('counts only the real time after a parachute', () => {
    sessions.start(45, BAG);
    sessions.extend();
    clock.now += minutes(50);
    expect(sessions.useParachute()).toMatchObject({ focusedSeconds: 3000, addedMinutes: 15 });
  });

  it('is refused in a lock from a routine', () => {
    lock.startRoutine('a', 'r1', 60);
    expect(() => sessions.extend()).toThrow();
    expect(lock.lock?.addedMinutes).toBe(0);
  });
});

describe('parachutes for days in a row', () => {
  const focusOn = (day: number, month = 1) => {
    clock.now = at(month, day);
    sessions.start(5, BAG);
    clock.now += minutes(5);
    sessions.sync();
  };
  const daysOn = (from: number, to: number) => {
    for (let day = from; day <= to; day++) focusOn(day);
  };
  const held = () => sessions.parachutes().held;

  it('gives one on every 7th day, and never holds more than 3', () => {
    daysOn(1, 6);
    expect(held()).toBe(1);
    focusOn(7);
    expect(held()).toBe(2);
    daysOn(8, 14);
    expect(held()).toBe(3);
    daysOn(15, 21);
    expect(held()).toBe(3);
  });

  it('gives it once, also with more sessions that day', () => {
    daysOn(1, 7);
    focusOn(7);
    open().sync();
    expect(held()).toBe(2);
  });

  it('starts again after a day without focus', () => {
    daysOn(1, 6);
    daysOn(8, 13);
    expect(held()).toBe(1);
    focusOn(14);
    expect(held()).toBe(2);
  });

  it('counts days that are saved later in their order', () => {
    daysOn(1, 5);
    for (const day of [6, 7, 8]) {
      clock.now = at(1, day, 9);
      lock.startRoutine(`d${day}`, 'r1', 60);
      clock.now = at(1, day, 10);
      lock.resume();
    }
    expect(open().parachutes().held).toBe(2);
    expect(
      db.all("SELECT earned_on, session_id FROM parachute_events WHERE reason = 'streak'"),
    ).toEqual([{ earned_on: '2027-01-07', session_id: 'd7' }]);
  });

  it('gives the refill of the 1st before a later streak, also if both are saved at once', () => {
    clock.now = at(1, 28);
    sessions.start(45, BAG);
    sessions.useParachute();
    expect(held()).toBe(0);
    for (let day = 28; day <= 35; day++) {
      clock.now = at(1, day, 14);
      lock.startRoutine(`d${day}`, 'r1', 60);
      clock.now = at(1, day, 15);
      lock.resume();
    }
    expect(open().parachutes().held).toBe(2);
  });

  it('says so on the Done page, also if a later session is shown', () => {
    daysOn(1, 6);
    expect(sessions.takeEnded()?.earned).toEqual([]);
    clock.now = at(1, 7);
    for (const id of ['a', 'b']) {
      lock.startRoutine(id, 'r1', 60);
      clock.now += minutes(60);
      lock.resume();
    }
    sessions.sync();
    expect(sessions.takeEnded()).toMatchObject({ id: 'b', earned: ['parachute', 'shield'] });
    clock.now += minutes(5);
    sessions.start(5, BAG);
    clock.now += minutes(5);
    expect(sessions.takeEnded()?.earned).toEqual([]);
  });

  it('is saved together with the day, or not at all', () => {
    daysOn(1, 6);
    clock.now = at(1, 7);
    sessions.start(5, BAG);
    clock.now += minutes(5);
    db.exec(
      "CREATE TRIGGER broken BEFORE INSERT ON parachute_events BEGIN SELECT RAISE(ABORT, 'disk full'); END",
    );
    expect(() => sessions.sync()).toThrow('disk full');
    expect(floors()).toHaveLength(6);
    db.exec('DROP TRIGGER broken');
    expect(held()).toBe(2);
    expect(floors()).toHaveLength(7);
  });

  it('tells how many days are left', () => {
    expect(sessions.parachutes().daysToNext).toBe(7);
    daysOn(1, 3);
    expect(sessions.parachutes().daysToNext).toBe(4);
    // Today isn't done yet, but the days before it still count.
    clock.now = at(1, 4);
    expect(sessions.parachutes().daysToNext).toBe(4);
    daysOn(4, 7);
    expect(sessions.parachutes().daysToNext).toBe(7);
  });
});

describe('shields', () => {
  const finish = () => {
    sessions.start(5, BAG);
    clock.now += minutes(5);
    sessions.sync();
  };
  const daysOn = (from: number, to: number) => {
    for (let day = from; day <= to; day++) {
      clock.now = at(1, day);
      finish();
    }
  };
  const now = () => createDays(db).shieldsOn(localDay(new Date(clock.now)));
  const shields = () => now().held;
  const saved = () => now().saved;
  /** What is written down for good. */
  const written = () =>
    db
      .all<{ day: string }>("SELECT saved_day AS day FROM shield_events WHERE reason = 'used'")
      .map(({ day }) => day);

  it('gives one on every 7th day, once, and never holds more than 3', () => {
    daysOn(1, 6);
    expect(shields()).toBe(0);
    daysOn(7, 7);
    finish();
    open().sync();
    expect(shields()).toBe(1);
    daysOn(8, 28);
    expect(shields()).toBe(3);
  });

  it('is earned also while 3 parachutes are held', () => {
    daysOn(1, 21);
    expect(sessions.parachutes().held).toBe(3);
    expect(shields()).toBe(3);
  });

  it('saves a missed day once, and the streak goes on without counting it', () => {
    daysOn(1, 9);
    // The 10th is not over yet.
    clock.now = at(1, 10, 23, 59);
    sessions.sync();
    expect(saved()).toEqual([]);
    clock.now = at(1, 11, 0, 1);
    sessions.sync();
    sessions.sync();
    expect(saved()).toEqual(['2027-01-10']);
    expect(shields()).toBe(0);
    // 9 days, so 5 more until 14.
    expect(sessions.parachutes().daysToNext).toBe(5);
    daysOn(11, 14);
    expect(shields()).toBe(0);
    daysOn(15, 15);
    expect(shields()).toBe(1);
  });

  it('uses it for the oldest missed day, and the streak ends on the next one', () => {
    daysOn(1, 9);
    clock.now = at(1, 12);
    sessions.sync();
    expect(saved()).toEqual(['2027-01-10']);
    expect(sessions.parachutes().daysToNext).toBe(7);
  });

  it('gives the same result if the app was closed all the time', () => {
    daysOn(1, 7);
    for (const day of [8, 10]) {
      clock.now = at(1, day, 9);
      lock.startRoutine(`d${day}`, 'r1', 60);
      clock.now = at(1, day, 10);
      lock.resume();
    }
    clock.now = at(1, 11);
    open().sync();
    expect(saved()).toEqual(['2027-01-09']);
    expect(sessions.parachutes().daysToNext).toBe(5);
  });

  it('waits for a lock that started on the day before', () => {
    daysOn(1, 9);
    clock.now = at(1, 10, 23, 50);
    sessions.start(30, BAG);
    clock.now = at(1, 11, 0, 5);
    sessions.sync();
    expect(saved()).toEqual([]);
    clock.now = at(1, 11, 0, 30);
    sessions.sync();
    expect(saved()).toEqual([]);
    expect(floors()).toContain('2027-01-10');
  });

  it('does not repair days from before the first shield', () => {
    daysOn(1, 5);
    daysOn(7, 12);
    expect(saved()).toEqual([]);
    expect(sessions.parachutes().daysToNext).toBe(1);
  });

  it('is only used up when a later lock counts', () => {
    daysOn(1, 9);
    clock.now = at(1, 11);
    sessions.sync();
    expect(saved()).toEqual(['2027-01-10']);
    expect(written()).toEqual([]);
    sessions.start(4, BAG);
    clock.now += minutes(4);
    sessions.sync();
    expect(written()).toEqual([]);
    finish();
    expect(written()).toEqual(['2027-01-10']);
  });

  it('is not lost if the date is ahead for a while', () => {
    daysOn(1, 21);
    clock.now = at(1, 28);
    sessions.sync();
    expect(shields()).toBe(0);
    clock.now = at(1, 21, 20);
    sessions.sync();
    expect(shields()).toBe(3);
    expect(saved()).toEqual([]);
  });

  it('is not lost if the date is back for a while', () => {
    daysOn(3, 8);
    daysOn(10, 20);
    expect(shields()).toBe(1);
    clock.now = at(1, 10);
    finish();
    expect(shields()).toBe(1);
    clock.now = at(1, 22);
    sessions.sync();
    expect(saved()).toEqual(['2027-01-21']);
  });

  it('is saved together with the day and the parachute, or not at all', () => {
    daysOn(1, 6);
    clock.now = at(1, 7);
    sessions.start(5, BAG);
    clock.now += minutes(5);
    db.exec(
      "CREATE TRIGGER broken BEFORE INSERT ON shield_events BEGIN SELECT RAISE(ABORT, 'disk full'); END",
    );
    expect(() => sessions.sync()).toThrow('disk full');
    expect(floors()).toHaveLength(6);
    expect(db.all('SELECT id FROM parachute_events')).toHaveLength(1);
    db.exec('DROP TRIGGER broken');
    sessions.sync();
    expect(floors()).toHaveLength(7);
    expect(shields()).toBe(1);
  });
});

describe('locks started by a routine', () => {
  const saved = () =>
    db.all(
      `SELECT id, routine_id, source, status, planned_minutes, focused_seconds, suitcase_count, bag, local_date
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
    expect(sessions.start(45, BAG).routineName).toBeNull();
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
      bag: 2,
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
    sessions.start(45, BAG);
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

describe('Pomodoro', () => {
  const plan = { focus: 25, rest: 5, cycles: 2 };
  const start = () => sessions.startPomodoro(plan, { number: 2, apps: 3 });

  it('is one session with only the focus time as its length', () => {
    expect(start()).toMatchObject({ status: 'active', plannedMinutes: 50, pomodoro: plan });
    expect(sessions.active()?.plannedEndAt.getTime()).toBe(at(1, 5, 12, 55));
    expect(db.all('SELECT source, bag, suitcase_count AS n FROM focus_sessions')).toEqual([
      { source: 'pomodoro', bag: 2, n: 3 },
    ]);
    // The normal length on the Start page stays as it was.
    expect(db.all('SELECT last_dial_minutes AS m FROM settings')).toEqual([{ m: 45 }]);
  });

  it('counts the focus time and the day when it is finished', () => {
    start();
    clock.now = at(1, 5, 12, 55);
    expect(sessions.takeEnded()).toMatchObject({ status: 'completed', focusedSeconds: 50 * 60 });
    expect(floors()).toEqual(['2027-01-05']);
  });

  it.each([
    [40, 35],
    [27, 25],
    [10, 10],
  ])('ended after %d minutes it counts %d', (passed, focused) => {
    start();
    clock.now += minutes(passed);
    expect(sessions.useParachute()).toMatchObject({
      status: 'parachute',
      focusedSeconds: focused * 60,
    });
    expect(floors()).toEqual([]);
  });

  it('counts for the day it started', () => {
    clock.now = at(1, 5, 23, 30);
    start();
    clock.now = at(1, 6, 0, 25);
    sessions.sync();
    expect(floors()).toEqual(['2027-01-05']);
  });

  it("can't be made longer", () => {
    start();
    expect(() => sessions.extend()).toThrow();
  });

  it('starts only with times that are allowed, and saves nothing if the lock cannot start', () => {
    for (const wrong of [
      { ...plan, focus: 4 },
      { ...plan, rest: 31 },
      { ...plan, cycles: 3 },
    ]) {
      expect(() => sessions.startPomodoro(wrong, BAG)).toThrow();
    }
    lock.failStart = true;
    expect(start).toThrow('no permission');
    expect(rows()).toHaveLength(0);
  });

  it('returns the running session if there is one', () => {
    const { id } = sessions.start(45, BAG);
    expect(start().id).toBe(id);
  });
});
