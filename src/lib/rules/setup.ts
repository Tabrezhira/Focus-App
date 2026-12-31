// Rules for what the app opens on.

/** True when all 4 phone settings are on. The Start page opens only then. */
export function allOn(permissions: Record<string, boolean>): boolean {
  return Object.values(permissions).every(Boolean);
}

/** Whether to ask for access now. During a lock and its result it waits, so the owner sees those first. */
export function mustAsk(state: {
  isLocked: boolean;
  hasResult: boolean;
  isReady: boolean;
}): boolean {
  return !state.isReady && !state.isLocked && !state.hasResult;
}

/** What the start page shows. */
export type HomePage = 'lock' | 'result' | 'allow-access' | 'start';

/** Picks what the start page shows. A running lock always comes first. */
export function homePage(state: {
  isLocked: boolean;
  hasResult: boolean;
  isAsking: boolean;
}): HomePage {
  if (state.isLocked) return 'lock';
  if (state.hasResult) return 'result';
  return state.isAsking ? 'allow-access' : 'start';
}
