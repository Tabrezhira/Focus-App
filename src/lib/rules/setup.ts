// Rules for what the app opens on.

/** True when all 4 phone settings are on. The dial opens only then. */
export function allOn(permissions: Record<string, boolean>): boolean {
  return Object.values(permissions).every(Boolean);
}

/** What the start page shows. */
export type HomePage = 'lock' | 'result' | 'allow-access' | 'dial';

/** Picks what the start page shows. A running lock always comes first. */
export function homePage(state: {
  isLocked: boolean;
  hasResult: boolean;
  isAsking: boolean;
}): HomePage {
  if (state.isLocked) return 'lock';
  if (state.hasResult) return 'result';
  return state.isAsking ? 'allow-access' : 'dial';
}
