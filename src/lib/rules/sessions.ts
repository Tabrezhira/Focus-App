// Rules for how a session counts once it has ended.
import { spokenLength } from './length';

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

/** What the Done page says about an ended session. */
export function resultText(session: { status: EndReason; focusedSeconds: number }): {
  title: string;
  /** Big, for example 45. */
  minutes: string;
  detail: string;
} {
  const whole = Math.floor(session.focusedSeconds / 60);
  const detail = {
    completed: 'Your phone is unlocked.',
    parachute: 'You used a parachute. Your phone is unlocked.',
    interrupted: 'The lock was turned off in settings.',
  }[session.status];
  return {
    title: session.status === 'completed' ? 'DONE' : 'ENDED',
    minutes: whole < 1 ? '<1' : String(whole),
    detail,
  };
}

/** The text for Android's share window. */
export function shareText(focusedSeconds: number, streak: number): string {
  const focused = `${spokenLength(Math.floor(focusedSeconds / 60))} focused.`;
  return streak === 0 ? focused : `${focused} ${streak} ${streak === 1 ? 'day' : 'days'} in a row.`;
}
