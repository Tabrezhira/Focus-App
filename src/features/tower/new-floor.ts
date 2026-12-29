// Remembers the floor that was just earned, so the Tower can let it drop into place once.
// Kept in memory only: after the app closes, the floor is simply there.
let waiting: string | null = null;

/** Called when a session has built the floor of this day. */
export function rememberNewFloor(day: string): void {
  waiting = day;
}

/** True if this day's floor was not shown yet. */
export const isNewFloor = (day: string): boolean => waiting === day;

/** Called once the floor was shown. */
export function forgetNewFloor(): void {
  waiting = null;
}
