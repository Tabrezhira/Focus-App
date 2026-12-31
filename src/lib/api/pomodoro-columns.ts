// The columns of a saved session that say what its Pomodoro was.
import type { Pomodoro } from '../rules/pomodoro';

/** All three are empty for a normal lock. */
export interface PomodoroColumns {
  focus_minutes: number | null;
  break_minutes: number | null;
  cycles: number | null;
}

/** The Pomodoro of a session, or null for a normal lock. */
export function pomodoroOf(row: PomodoroColumns): Pomodoro | null {
  const { focus_minutes: focus, break_minutes: rest, cycles } = row;
  return focus === null || rest === null || cycles === null ? null : { focus, rest, cycles };
}
