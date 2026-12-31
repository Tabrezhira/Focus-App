// Reads the Tower from the saved sessions and floors. It saves nothing of its own, so it can't disagree with the history.
import type { Db } from '../db/db';
import { FLOOR_MINUTES, localDay } from '../rules/sessions';
import {
  average,
  buildFloors,
  daysText,
  floorText,
  lastDays,
  sessionsText,
  streak,
  totalText,
  type ChartDay,
  type Floor,
  type NumberText,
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

/** What the result page says about the Tower. */
export interface TowerResult {
  title: string;
  streak: string;
  /** The day whose floor this session built, or null if it was already there. */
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

  /** The floor and streak after a finished session, or null if the session was not finished. */
  function after(sessionId: string): TowerResult | null {
    sync();
    const session = db.all<{ local_date: string; planned_minutes: number }>(
      "SELECT local_date, planned_minutes FROM focus_sessions WHERE id = ? AND status = 'completed'",
      [sessionId],
    )[0];
    if (!session) return null;
    const today = localDay(now());
    const days = floorDays();
    const builtFloor =
      db.all('SELECT floor_date FROM tower_floors WHERE session_id = ?', [sessionId]).length > 0;
    const number = days.filter((day) => day <= session.local_date).length;
    const { value, unit } = daysText(streak(days, today));
    return {
      title:
        session.planned_minutes < FLOOR_MINUTES
          ? `Locks of ${FLOOR_MINUTES} minutes or more count for your streak`
          : floorText(builtFloor ? { number } : null, session.local_date === today),
      streak: `Streak: ${value} ${unit}`,
      newDay: builtFloor ? session.local_date : null,
    };
  }

  return { read, after, streak: streakNow };
}
