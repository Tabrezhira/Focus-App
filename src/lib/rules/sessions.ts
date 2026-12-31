// Rules for how a session counts once it has ended.

/** How a lock can end. */
export type EndReason = 'completed' | 'parachute' | 'interrupted';

/** A finished lock of at least this long makes a day of the streak. */
export const FLOOR_MINUTES = 5;

/** One tap on +15 adds this. */
export const MINUTES_TO_ADD = 15;

/** Most minutes that can be added to one lock, 4 times 15. */
export const MAX_ADDED = 60;

/** The time that counts, and whether the day's floor is earned. */
export function sessionResult(
  reason: EndReason,
  plannedMinutes: number,
  focusedMs: number,
): { focusedSeconds: number; earnsFloor: boolean } {
  const planned = plannedMinutes * 60;
  if (reason === 'completed') {
    return { focusedSeconds: planned, earnsFloor: plannedMinutes >= FLOOR_MINUTES };
  }
  const soFar = Math.floor(focusedMs / 1000);
  return { focusedSeconds: Math.min(planned, Math.max(0, soFar)), earnsFloor: false };
}

/** The day on the phone's calendar, for example 2027-01-05. A session counts for the day it started. */
export function localDay(date: Date): string {
  const parts = [date.getFullYear(), date.getMonth() + 1, date.getDate()];
  return parts.map((n) => String(n).padStart(2, '0')).join('-');
}

/** What the result page says about an ended session. */
export function resultText(session: { status: EndReason; focusedSeconds: number }): {
  title: string;
  time: string;
  detail: string;
} {
  const minutes = Math.floor(session.focusedSeconds / 60);
  const time = minutes < 1 ? 'Under 1 min' : `${minutes} min`;
  return {
    completed: { title: 'Session complete', time, detail: 'Your phone is unlocked.' },
    parachute: {
      title: 'Ended early',
      time,
      detail: 'You used a parachute. Your phone is unlocked.',
    },
    interrupted: {
      title: 'Session interrupted',
      time,
      detail: 'The lock was turned off in settings.',
    },
  }[session.status];
}
