// Saves focus sessions from start to end. The lock and the clock are passed in, so every crash can be tested.
import { inTransaction, type Db } from '../db/db';
import { addDays } from '../rules/calendar';
import { setMinutes } from '../rules/length';
import { daysToNext, earnsOne, nextRefillDay, refillMonth, type Reward } from '../rules/parachutes';
import { focusMinutes, isAllowed, totalMinutes, type Pomodoro } from '../rules/pomodoro';
import { localDay, MAX_ADDED, MINUTES_TO_ADD, sessionResult } from '../rules/sessions';
import { streak } from '../rules/streak';
import { createDays } from './days';
import { pomodoroOf, type PomodoroColumns } from './pomodoro-columns';
import type { Ending, RoutineStart } from './lock-status';

/** What this file needs from the lock module. */
export interface LockForSessions {
  start(id: string, minutes: number): void;
  startPomodoro(id: string, pomodoro: Pomodoro): void;
  /** Continues or ends a lock that lost its service. */
  resume(): void;
  running(): { id: string; addedMinutes: number } | null;
  /** Makes the lock 15 minutes longer. False if it had already ended by itself. */
  extend(id: string): boolean;
  /** False if the lock had already ended by itself. */
  endWithParachute(id: string): boolean;
  listEndings(): Ending[];
  clearEnding(id: string): void;
  /** Locks that routines started by themselves. */
  listStarts(): RoutineStart[];
  clearStart(id: string): void;
}

/** A session that is over. */
export type EndedSession = Session & {
  status: Ending['reason'];
  /** Earned since the last result, by this session or one saved together with it. */
  earned: Reward[];
};

/** One focus session. */
export interface Session {
  id: string;
  status: 'active' | Ending['reason'];
  /** Only the focus time, if it is a Pomodoro. */
  plannedMinutes: number;
  /** Added during the lock. The full length is both together. */
  addedMinutes: number;
  focusedSeconds: number;
  startedAt: Date;
  plannedEndAt: Date;
  /** The routine that started it, or null for the Start page or a deleted routine. */
  routineName: string | null;
  /** Such a lock can't be made longer. */
  isFromRoutine: boolean;
  /** The parts, or null for a normal lock. A Pomodoro can't be made longer either. */
  pomodoro: Pomodoro | null;
}

/** The bag a lock uses. */
export interface UsedBag {
  number: number;
  apps: number;
}

/** Parachutes held, and when the next one can come. */
export interface Parachutes {
  held: number;
  nextRefill: string;
  /** Days in a row still needed to earn one. */
  daysToNext: number;
}

interface SessionRow extends PomodoroColumns {
  id: string;
  status: Session['status'];
  source: string;
  planned_minutes: number;
  added_minutes: number;
  focused_seconds: number;
  started_at: string;
  planned_end_at: string;
  local_date: string;
  routine_name: string | null;
}

interface Needs {
  db: Db;
  lock: LockForSessions;
  now: () => Date;
  newId: () => string;
}

const toSession = (row: SessionRow): Session => ({
  id: row.id,
  status: row.status,
  plannedMinutes: row.planned_minutes,
  addedMinutes: row.added_minutes,
  focusedSeconds: row.focused_seconds,
  startedAt: new Date(row.started_at),
  plannedEndAt: new Date(row.planned_end_at),
  routineName: row.routine_name,
  isFromRoutine: row.source === 'routine',
  pomodoro: pomodoroOf(row),
});

const SESSIONS = `SELECT s.*, r.name AS routine_name
  FROM focus_sessions s LEFT JOIN routines r ON r.id = s.routine_id`;

/** Creates the session functions. Each one first saves endings that are still waiting. */
export function createSessions({ db, lock, now, newId }: Needs) {
  /** Ended since the app opened, and its result not shown yet. */
  let endedId: string | null = null;
  const earned = new Set<Reward>();

  const findRow = (id: string) => db.all<SessionRow>(`${SESSIONS} WHERE s.id = ?`, [id])[0];

  const findActive = () => db.all<SessionRow>(`${SESSIONS} WHERE s.status = 'active'`)[0];

  const held = () =>
    db.all<{ held: number }>('SELECT COALESCE(SUM(change), 0) AS held FROM parachute_events')[0]
      ?.held ?? 0;

  const { countedDays, writtenDays, unwrittenDays, heldShields, shieldsOn } = createDays(db);

  /** Uses up shields for the missed days before a day that counts. */
  function saveMissedDays(before: string, at: string): void {
    for (const day of unwrittenDays(addDays(before, -1))) {
      db.run(
        "INSERT INTO shield_events (id, change, reason, saved_day, created_at) VALUES (?, -1, 'used', ?, ?)",
        [`saved-${day}`, day, at],
      );
    }
  }

  /** Saves how much longer a lock became. The app may have stopped before it could do so. */
  function saveAdded(row: SessionRow, addedMinutes: number): void {
    if (row.added_minutes === addedMinutes) return;
    const end = new Date(row.planned_end_at).getTime();
    const later = end + (addedMinutes - row.added_minutes) * 60_000;
    db.run('UPDATE focus_sessions SET added_minutes = ?, planned_end_at = ? WHERE id = ?', [
      addedMinutes,
      new Date(later).toISOString(),
      row.id,
    ]);
  }

  /** Saves a lock that started by itself. Doing it twice changes nothing. */
  function saveStart(start: RoutineStart): void {
    db.run(
      `INSERT INTO focus_sessions
         (id, routine_id, source, planned_minutes, suitcase_count, bag, started_at, planned_end_at, local_date)
       VALUES (?, (SELECT id FROM routines WHERE id = ?), 'routine', ?, ?, ?, ?, ?, ?)
       ON CONFLICT (id) DO NOTHING`,
      [
        start.id,
        start.routineId,
        Math.round(start.durationMs / 60_000),
        start.suitcaseCount,
        start.bag,
        new Date(start.startedAt).toISOString(),
        new Date(start.startedAt + start.durationMs).toISOString(),
        start.localDate,
      ],
    );
  }

  /** Gives the parachute of the 1st, if one was due at this time. */
  function giveRefill(at: Date): void {
    const used = db.all<{ created_at: string }>(
      "SELECT created_at FROM parachute_events WHERE reason = 'used' ORDER BY created_at DESC LIMIT 1",
    )[0];
    const month = used && refillMonth(held(), new Date(used.created_at), at);
    if (!month) return;
    db.run(
      `INSERT INTO parachute_events (id, change, reason, refill_month, created_at) VALUES (?, 1, 'refill', ?, ?)
       ON CONFLICT DO NOTHING`,
      [`refill-${month}`, month, at.toISOString()],
    );
  }

  /** Saves one ending: session, floor and parachute together, or nothing. */
  function saveEnding(ending: Ending): void {
    const row = findRow(ending.id);
    // Already saved, if the app stopped before the lock module could forget it.
    if (row?.status !== 'active') return;
    const { focusedSeconds, earnsFloor } = sessionResult(
      ending.reason,
      row.planned_minutes + ending.addedMinutes,
      ending.focusedMs,
    );
    const endedAt = new Date(ending.endedAt).toISOString();
    const gained: Reward[] = [];
    inTransaction(db, () => {
      // First, so that a refill from before this ending isn't lost to a parachute that it earns.
      giveRefill(new Date(ending.endedAt));
      saveAdded(row, ending.addedMinutes);
      db.run(
        'UPDATE focus_sessions SET status = ?, focused_seconds = ?, ended_at = ? WHERE id = ?',
        [ending.reason, focusedSeconds, endedAt, row.id],
      );
      if (earnsFloor) {
        // Only here, when a day really counts, so a wrong date on the phone can't use them up.
        saveMissedDays(row.local_date, endedAt);
        const isNewDay = db.run(
          `INSERT INTO tower_floors (floor_date, session_id, created_at) VALUES (?, ?, ?)
           ON CONFLICT (floor_date) DO NOTHING`,
          [row.local_date, row.id, endedAt],
        );
        // Only the session that made the day count can earn something.
        const days = isNewDay > 0 ? streak(countedDays(), row.local_date, writtenDays()) : 0;
        if (earnsOne(days, held())) {
          const given = db.run(
            `INSERT INTO parachute_events (id, change, reason, session_id, earned_on, created_at)
             VALUES (?, 1, 'streak', ?, ?, ?) ON CONFLICT DO NOTHING`,
            [`streak-${row.local_date}`, row.id, row.local_date, endedAt],
          );
          if (given > 0) gained.push('parachute');
        }
        if (earnsOne(days, heldShields())) {
          const given = db.run(
            `INSERT INTO shield_events (id, change, reason, earned_on, created_at)
             VALUES (?, 1, 'streak', ?, ?) ON CONFLICT DO NOTHING`,
            [`streak-${row.local_date}`, row.local_date, endedAt],
          );
          if (given > 0) gained.push('shield');
        }
      }
      if (ending.reason === 'parachute') {
        db.run(
          "INSERT INTO parachute_events (id, change, reason, session_id, created_at) VALUES (?, -1, 'used', ?, ?)",
          [`used-${row.id}`, row.id, endedAt],
        );
      }
    });
    endedId = row.id;
    for (const reward of gained) earned.add(reward);
  }

  /** The session whose result should be shown now, or null. Gives each one only once. */
  function takeEnded(): EndedSession | null {
    sync();
    const session = endedId ? get(endedId) : null;
    const result =
      session && session.status !== 'active'
        ? { ...session, status: session.status, earned: [...earned].sort() }
        : null;
    endedId = null;
    earned.clear();
    return result;
  }

  /** Brings the database in line with the lock. Safe to call at any time, any number of times. */
  function sync(): void {
    lock.resume();
    // First, because an ending needs its session, and a session without a running lock is deleted below.
    for (const start of lock.listStarts()) {
      saveStart(start);
      lock.clearStart(start.id);
    }
    // Read before the endings: a lock that ends in between is then still seen as running, and saved next time.
    const running = lock.running();
    for (const ending of lock.listEndings()) {
      saveEnding(ending);
      lock.clearEnding(ending.id);
    }
    // Any other active session never got its lock, because the app stopped while starting it.
    db.run("DELETE FROM focus_sessions WHERE status = 'active' AND id IS NOT ?", [
      running?.id ?? null,
    ]);
    const row = running && findRow(running.id);
    if (row) saveAdded(row, running.addedMinutes);
    giveRefill(now());
  }

  function active(): Session | null {
    sync();
    const row = findActive();
    return row ? toSession(row) : null;
  }

  function get(id: string): Session | null {
    const row = findRow(id);
    return row ? toSession(row) : null;
  }

  /** Saves a session and starts its lock, or neither. */
  function begin(minutes: number, pomodoro: Pomodoro | null, bag: UsedBag): Session {
    const id = newId();
    const from = now();
    const total = pomodoro ? totalMinutes(pomodoro) : minutes;
    db.run(
      `INSERT INTO focus_sessions
         (id, source, planned_minutes, focus_minutes, break_minutes, cycles,
          suitcase_count, bag, started_at, planned_end_at, local_date)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id,
        pomodoro ? 'pomodoro' : 'dial',
        minutes,
        pomodoro?.focus ?? null,
        pomodoro?.rest ?? null,
        pomodoro?.cycles ?? null,
        bag.apps,
        bag.number,
        from.toISOString(),
        new Date(from.getTime() + total * 60_000).toISOString(),
        localDay(from),
      ],
    );
    try {
      if (pomodoro) lock.startPomodoro(id, pomodoro);
      else lock.start(id, minutes);
    } catch (error) {
      db.run('DELETE FROM focus_sessions WHERE id = ?', [id]);
      throw error;
    }
    const session = get(id);
    if (!session) throw new Error('The session was not saved');
    return session;
  }

  /** Starts a lock from the Start page. Returns the running session if there already is one. */
  function start(minutes: number, bag: UsedBag): Session {
    const running = active();
    if (running) return running;
    if (setMinutes(minutes) !== minutes) throw new Error('A lock cannot have this length');
    const session = begin(minutes, null, bag);
    db.run('UPDATE settings SET last_dial_minutes = ?, updated_at = ? WHERE id = 1', [
      minutes,
      now().toISOString(),
    ]);
    return session;
  }

  /** Starts a Pomodoro from the Start page. Returns the running session if there already is one. */
  function startPomodoro(pomodoro: Pomodoro, bag: UsedBag): Session {
    const running = active();
    if (running) return running;
    if (!isAllowed(pomodoro)) throw new Error('A Pomodoro cannot have these times');
    return begin(focusMinutes(pomodoro), pomodoro, bag);
  }

  /** Makes the running lock 15 minutes longer. Null if it has just ended by itself. */
  function extend(): Session | null {
    const session = active();
    if (!session) return null;
    const isFixed = session.isFromRoutine || session.pomodoro !== null;
    if (isFixed || session.addedMinutes + MINUTES_TO_ADD > MAX_ADDED) {
      throw new Error('This lock cannot be made longer');
    }
    lock.extend(session.id);
    return active();
  }

  /** Ends the running lock early. If its timer has just ended, no parachute is used. */
  function useParachute(): Session {
    // Read before syncing, so a lock that has just ended is still found. A routine's lock may not be saved yet.
    const id = lock.running()?.id ?? findActive()?.id;
    if (id && active()) {
      if (held() < 1) throw new Error('No parachute left');
      lock.endWithParachute(id);
      sync();
    }
    const session = id ? get(id) : null;
    if (!session) throw new Error('No lock is running');
    return session;
  }

  function parachutes(): Parachutes {
    sync();
    const today = localDay(now());
    return {
      held: held(),
      nextRefill: localDay(nextRefillDay(now())),
      daysToNext: daysToNext(streak(countedDays(), today, shieldsOn(today).saved)),
    };
  }

  return { sync, active, get, takeEnded, start, startPomodoro, extend, useParachute, parachutes };
}
