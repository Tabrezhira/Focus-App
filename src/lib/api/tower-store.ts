// Reads the Tower from the saved sessions and floors. It saves nothing of its own, so it can't disagree with the history.
import type { Db } from '../db/db';
import { DAYS_TO_EARN } from '../rules/parachutes';
import { FLOOR_MINUTES, localDay } from '../rules/sessions';
import {
  average,
  buildFloors,
  lastDays,
  sessionsText,
  streak,
  thisWeek,
  totalText,
  type ChartDay,
  type Floor,
  type NumberText,
  type WeekDay,
} from '../rules/tower';

/** Everything the Tower page shows. */
export interface Tower {
  floors: Floor[];
  todayDone: boolean;
  streak: number;
  total: NumberText;
  sessions: NumberText;
  days: ChartDay[];
  average: number;
}

/** The numbers on the Done page. */
export interface Result {
  todayMinutes: number;
  streak: number;
  week: WeekDay[];
  /** Says that a parachute was earned, or why a short lock doesn't count. */
  note: string | null;
  /** The day that this session made count, or null if it already did. */
  newDay: string | null;
}

interface DayRow {
  local_date: string;
  seconds: number;
  finished: number;
  ended: number;
}

interface Needs {
  db: Db;
  /** Saves endings that are still waiting in the lock module. */
  sync: () => void;
  now: () => Date;
}

/** Creates the Tower functions. */
export function createTower({ db, sync, now }: Needs) {
  const floorDays = () =>
    db.all<{ floor_date: string }>('SELECT floor_date FROM tower_floors').map((f) => f.floor_date);

  function read(): Tower {
    sync();
    const today = localDay(now());
    const floors = floorDays();
    // One row a day, so this stays small after years of use.
    const rows = db.all<DayRow>(
      `SELECT local_date, SUM(focused_seconds) AS seconds, SUM(status = 'completed') AS finished, COUNT(*) AS ended
       FROM focus_sessions WHERE status <> 'active' GROUP BY local_date`,
    );
    const sum = (key: 'seconds' | 'finished' | 'ended') =>
      rows.reduce((total, row) => total + row[key], 0);
    const secondsByDay = new Map(rows.map((row) => [row.local_date, row.seconds]));
    return {
      floors: buildFloors(floors, today),
      todayDone: floors.includes(today),
      streak: streak(floors, today),
      total: totalText(sum('seconds')),
      sessions: sessionsText({ finished: sum('finished'), all: sum('ended') }),
      days: lastDays(secondsByDay, today),
      average: average(secondsByDay, today),
    };
  }

  /** Days in a row, for the top of the pages. */
  function streakNow(): number {
    sync();
    return streak(floorDays(), localDay(now()));
  }

  /** What the Done page shows for an ended session. */
  function result(sessionId: string): Result {
    sync();
    const today = localDay(now());
    const days = floorDays();
    const seconds =
      db.all<{ seconds: number }>(
        `SELECT COALESCE(SUM(focused_seconds), 0) AS seconds FROM focus_sessions
         WHERE local_date = ? AND status <> 'active'`,
        [today],
      )[0]?.seconds ?? 0;
    const session = db.all<{ status: string; minutes: number }>(
      'SELECT status, planned_minutes + added_minutes AS minutes FROM focus_sessions WHERE id = ?',
      [sessionId],
    )[0];
    const isTooShort = session?.status === 'completed' && session.minutes < FLOOR_MINUTES;
    const hasEarned =
      db.all("SELECT id FROM parachute_events WHERE reason = 'streak' AND session_id = ?", [
        sessionId,
      ]).length > 0;
    return {
      todayMinutes: Math.floor(seconds / 60),
      streak: streak(days, today),
      week: thisWeek(days, today),
      note: hasEarned
        ? `You earned a parachute for ${DAYS_TO_EARN} days in a row`
        : isTooShort
          ? `Locks of ${FLOOR_MINUTES} minutes or more count for your streak`
          : null,
      newDay:
        db.all<{ floor_date: string }>('SELECT floor_date FROM tower_floors WHERE session_id = ?', [
          sessionId,
        ])[0]?.floor_date ?? null,
    };
  }

  return { read, result, streak: streakNow };
}
