// Saves focus sessions from start to end. The lock and the clock are passed in, so every crash can be tested.
import { inTransaction, type Db } from '../db/db';
import { setMinutes } from '../rules/dial';
import { nextRefillDay, refillMonth } from '../rules/parachutes';
import { localDay, sessionResult } from '../rules/sessions';
import type { Ending } from './lock-status';

/** What this file needs from the lock module. */
export interface LockForSessions {
  start(id: string, minutes: number): void;
  /** Continues or ends a lock that lost its service. */
  resume(): void;
  runningId(): string | null;
  /** False if the lock had already ended by itself. */
  endWithParachute(id: string): boolean;
  listEndings(): Ending[];
  clearEnding(id: string): void;
}

/** A session that is over. */
export type EndedSession = Session & { status: Ending['reason'] };

/** One focus session. */
export interface Session {
  id: string;
  status: 'active' | Ending['reason'];
  plannedMinutes: number;
  focusedSeconds: number;
  startedAt: Date;
  plannedEndAt: Date;
}

/** Parachutes held, and the day a refill can come. */
export interface Parachutes {
  held: number;
  nextRefill: string;
}

interface SessionRow {
  id: string;
  status: Session['status'];
  planned_minutes: number;
  focused_seconds: number;
  started_at: string;
  planned_end_at: string;
  local_date: string;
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
  focusedSeconds: row.focused_seconds,
  startedAt: new Date(row.started_at),
  plannedEndAt: new Date(row.planned_end_at),
});

const isEnded = (session: Session): session is EndedSession => session.status !== 'active';

/** Creates the session functions. Each one first saves endings that are still waiting. */
export function createSessions({ db, lock, now, newId }: Needs) {
  /** Ended since the app opened, and its result not shown yet. */
  let endedId: string | null = null;

  const findRow = (id: string) =>
    db.all<SessionRow>('SELECT * FROM focus_sessions WHERE id = ?', [id])[0];

  const held = () =>
    db.all<{ held: number }>('SELECT COALESCE(SUM(change), 0) AS held FROM parachute_events')[0]
      ?.held ?? 0;

  /** Saves one ending: session, floor and parachute together, or nothing. */
  function saveEnding(ending: Ending): void {
    const row = findRow(ending.id);
    // Already saved, if the app stopped before the lock module could forget it.
    if (row?.status !== 'active') return;
    const { focusedSeconds, earnsFloor } = sessionResult(
      ending.reason,
      row.planned_minutes,
      ending.focusedMs,
    );
    const endedAt = new Date(ending.endedAt).toISOString();
    inTransaction(db, () => {
      db.run(
        'UPDATE focus_sessions SET status = ?, focused_seconds = ?, ended_at = ? WHERE id = ?',
        [ending.reason, focusedSeconds, endedAt, row.id],
      );
      if (earnsFloor) {
        db.run(
          `INSERT INTO tower_floors (floor_date, session_id, created_at) VALUES (?, ?, ?)
           ON CONFLICT (floor_date) DO NOTHING`,
          [row.local_date, row.id, endedAt],
        );
      }
      if (ending.reason === 'parachute') {
        db.run(
          "INSERT INTO parachute_events (id, change, reason, session_id, created_at) VALUES (?, -1, 'used', ?, ?)",
          [`used-${row.id}`, row.id, endedAt],
        );
      }
    });
    endedId = row.id;
  }

  /** The session whose result should be shown now, or null. Gives each one only once. */
  function takeEnded(): EndedSession | null {
    sync();
    const session = endedId ? get(endedId) : null;
    endedId = null;
    return session && isEnded(session) ? session : null;
  }

  function giveRefill(): void {
    const used = db.all<{ created_at: string }>(
      "SELECT created_at FROM parachute_events WHERE reason = 'used' ORDER BY created_at DESC LIMIT 1",
    )[0];
    const month = used && refillMonth(held(), new Date(used.created_at), now());
    if (!month) return;
    db.run(
      `INSERT INTO parachute_events (id, change, reason, refill_month, created_at) VALUES (?, 1, 'refill', ?, ?)
       ON CONFLICT DO NOTHING`,
      [`refill-${month}`, month, now().toISOString()],
    );
  }

  /** Brings the database in line with the lock. Safe to call at any time, any number of times. */
  function sync(): void {
    lock.resume();
    // Read before the endings: a lock that ends in between is then still seen as running, and saved next time.
    const running = lock.runningId();
    for (const ending of lock.listEndings()) {
      saveEnding(ending);
      lock.clearEnding(ending.id);
    }
    // Any other active session never got its lock, because the app stopped while starting it.
    db.run("DELETE FROM focus_sessions WHERE status = 'active' AND id IS NOT ?", [running]);
    giveRefill();
  }

  function active(): Session | null {
    sync();
    const row = db.all<SessionRow>("SELECT * FROM focus_sessions WHERE status = 'active'")[0];
    return row ? toSession(row) : null;
  }

  function get(id: string): Session | null {
    const row = findRow(id);
    return row ? toSession(row) : null;
  }

  /** The session that ended last, or null. Shows the result when the app opens after a lock. */
  function latest(): Session | null {
    sync();
    const row = db.all<SessionRow>(
      "SELECT * FROM focus_sessions WHERE status <> 'active' ORDER BY ended_at DESC LIMIT 1",
    )[0];
    return row ? toSession(row) : null;
  }

  /** Starts a lock from the dial. Returns the running session if there already is one. */
  function start(minutes: number, packedApps: number): Session {
    const running = active();
    if (running) return running;
    if (setMinutes(minutes) !== minutes) throw new Error('The dial has no such length');
    const id = newId();
    const from = now();
    db.run(
      `INSERT INTO focus_sessions
         (id, source, planned_minutes, suitcase_count, started_at, planned_end_at, local_date)
       VALUES (?, 'dial', ?, ?, ?, ?, ?)`,
      [
        id,
        minutes,
        packedApps,
        from.toISOString(),
        new Date(from.getTime() + minutes * 60_000).toISOString(),
        localDay(from),
      ],
    );
    try {
      lock.start(id, minutes);
    } catch (error) {
      db.run('DELETE FROM focus_sessions WHERE id = ?', [id]);
      throw error;
    }
    db.run('UPDATE settings SET last_dial_minutes = ?, updated_at = ? WHERE id = 1', [
      minutes,
      from.toISOString(),
    ]);
    const session = get(id);
    if (!session) throw new Error('The session was not saved');
    return session;
  }

  /** Ends the running lock early. If its timer has just ended, no parachute is used. */
  function useParachute(): Session {
    // Read before syncing, so a lock that has just ended is still found.
    const id = db.all<SessionRow>("SELECT * FROM focus_sessions WHERE status = 'active'")[0]?.id;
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
    return { held: held(), nextRefill: localDay(nextRefillDay(now())) };
  }

  return { sync, active, get, latest, takeEnded, start, useParachute, parachutes };
}
