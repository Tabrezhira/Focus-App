// Reads Stats, the Streak page and the Done page's numbers from the saved sessions and days.
// It saves nothing of its own, so it can't disagree with the history.
import type { Db } from '../db/db';
import { addDays, dateOf } from '../rules/calendar';
import { focusSpans } from '../rules/pomodoro';
import { FLOOR_MINUTES, localDay } from '../rules/sessions';
import { lastDay, periodOf, secondsByDay, timeIn, type Period, type Span } from '../rules/stats';
import {
  currentRun,
  longestStreak,
  streak,
  thisWeek,
  type Run,
  type WeekDay,
} from '../rules/streak';
import { createDays } from './days';
import { pomodoroOf, type PomodoroColumns } from './pomodoro-columns';

/** One page of Stats, in seconds. */
export interface Chart {
  /** One number for each hour, day or month. */
  seconds: number[];
  total: number;
  /** The day of the first lock, or null before it. */
  firstDay: string | null;
}

/** Everything the Streak page shows. Times are in seconds. */
export interface StreakPage {
  run: Run;
  todayCounts: boolean;
  shields: number;
  best: number;
  total: number;
  /** For each day since the first lock, also days without one. */
  average: number;
  longest: number;
}

/** The numbers on the Done page. */
export interface Result {
  todayMinutes: number;
  streak: number;
  week: WeekDay[];
  /** Why a short lock doesn't count, or null. */
  note: string | null;
}

interface Needs {
  db: Db;
  /** Saves endings that are still waiting in the lock module. */
  sync: () => void;
  now: () => Date;
}

const add = (numbers: Iterable<number>) => [...numbers].reduce((sum, one) => sum + one, 0);

/** Creates the functions. Each one first saves endings that are still waiting. */
export function createStats({ db, sync, now }: Needs) {
  const { countedDays, shieldsOn } = createDays(db);

  /** Focus time of the locks that started on these days, without breaks. A running lock is left out. */
  const spans = (from: string, to: string): Span[] =>
    db
      .all<PomodoroColumns & { started_at: string; seconds: number }>(
        `SELECT started_at, focused_seconds AS seconds, focus_minutes, break_minutes, cycles
         FROM focus_sessions
         WHERE local_date BETWEEN ? AND ? AND status <> 'active'`,
        [from, to],
      )
      .flatMap((row) => focusSpans(new Date(row.started_at), row.seconds, pomodoroOf(row)));

  const firstDay = () =>
    db.all<{ day: string | null }>(
      "SELECT MIN(local_date) AS day FROM focus_sessions WHERE status <> 'active'",
    )[0]?.day ?? null;

  function read(period: Period): number[] {
    // One day more at both ends: a lock can go over midnight, and the time zone may have changed since.
    return timeIn(period, spans(addDays(period.first, -1), addDays(lastDay(period), 1)));
  }

  /** The time of one day, month or year. */
  function chart(period: Period): Chart {
    sync();
    const seconds = read(period);
    return { seconds, total: add(seconds), firstDay: firstDay() };
  }

  function streakPage(): StreakPage {
    sync();
    const today = localDay(now());
    const days = countedDays();
    const { saved, held } = shieldsOn(today);
    const time = secondsByDay(spans('', '9999'));
    const total = Math.round(add(time.values()));
    const first = [...time.keys()].sort()[0];
    // Rounded, because a day is an hour shorter or longer when the clock changes.
    const since = first
      ? Math.round((dateOf(today).getTime() - dateOf(first).getTime()) / 86_400_000)
      : 0;
    return {
      run: currentRun(days, today, saved),
      todayCounts: days.includes(today),
      shields: held,
      best: Math.round(Math.max(0, ...time.values())),
      total,
      // At least one day, also if the phone's date was ahead for a while.
      average: Math.round(total / Math.max(1, since + 1)),
      longest: longestStreak(days, saved),
    };
  }

  /** Days in a row, for the top of the pages. */
  function streakNow(): number {
    sync();
    const today = localDay(now());
    return streak(countedDays(), today, shieldsOn(today).saved);
  }

  /** What the Done page shows for an ended session. */
  function result(sessionId: string): Result {
    sync();
    const today = localDay(now());
    const days = countedDays();
    const { saved } = shieldsOn(today);
    const session = db.all<{ status: string; minutes: number }>(
      'SELECT status, planned_minutes + added_minutes AS minutes FROM focus_sessions WHERE id = ?',
      [sessionId],
    )[0];
    const isTooShort = session?.status === 'completed' && session.minutes < FLOOR_MINUTES;
    return {
      todayMinutes: Math.floor(add(read(periodOf('day', today))) / 60),
      streak: streak(days, today, saved),
      week: thisWeek(days, today, saved),
      note: isTooShort ? `Locks of ${FLOOR_MINUTES} minutes or more count for your streak` : null,
    };
  }

  return { chart, streakPage, result, streak: streakNow };
}
