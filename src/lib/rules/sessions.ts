// Rules for how a session counts once it has ended.

/** How a lock can end. */
export type EndReason = 'completed' | 'parachute' | 'interrupted';

/** The time that counts, and whether the day's floor is earned. */
export function sessionResult(
  reason: EndReason,
  plannedMinutes: number,
  focusedMs: number,
): { focusedSeconds: number; earnsFloor: boolean } {
  const planned = plannedMinutes * 60;
  if (reason === 'completed') return { focusedSeconds: planned, earnsFloor: true };
  const soFar = Math.floor(focusedMs / 1000);
  return { focusedSeconds: Math.min(planned, Math.max(0, soFar)), earnsFloor: false };
}

/** The day on the phone's calendar, for example 2027-01-05. A session counts for the day it started. */
export function localDay(date: Date): string {
  const parts = [date.getFullYear(), date.getMonth() + 1, date.getDate()];
  return parts.map((n) => String(n).padStart(2, '0')).join('-');
}
