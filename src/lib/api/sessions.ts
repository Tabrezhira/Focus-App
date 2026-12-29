// Focus sessions on the phone: the session rules joined to the real database, lock and clock.
import { openDb } from '../db/open';
import {
  clearEnding,
  clearStart,
  endWithParachute,
  getEndings,
  getLockStatus,
  getStarts,
  resumeLock,
  startLock,
} from './lock';
import { createSessions } from './session-store';

let sessions: ReturnType<typeof createSessions> | undefined;

/** Returns the session functions. The database opens on the first call. */
export function getSessions() {
  sessions ??= createSessions({
    db: openDb(),
    lock: {
      start: startLock,
      resume: resumeLock,
      runningId: () => getLockStatus().id,
      endWithParachute,
      listEndings: getEndings,
      clearEnding,
      listStarts: getStarts,
      clearStart,
    },
    now: () => new Date(),
    // Only one lock runs at a time, so the time plus a random part is always unique.
    newId: () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
  });
  return sessions;
}
