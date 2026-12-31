// Focus sessions on the phone: the session rules joined to the real database, lock and clock.
import { openDb } from '../db/open';
import {
  clearEnding,
  clearStart,
  endWithParachute,
  extendLock,
  getEndings,
  getLockStatus,
  getStarts,
  resumeLock,
  startLock,
  startPomodoro,
} from './lock';
import { newId } from './new-id';
import { createSessions } from './session-store';

let sessions: ReturnType<typeof createSessions> | undefined;

/** Returns the session functions. The database opens on the first call. */
export function getSessions() {
  sessions ??= createSessions({
    db: openDb(),
    lock: {
      start: startLock,
      startPomodoro,
      resume: resumeLock,
      running: () => {
        const { id, addedMinutes } = getLockStatus();
        return id === null ? null : { id, addedMinutes };
      },
      extend: extendLock,
      endWithParachute,
      listEndings: getEndings,
      clearEnding,
      listStarts: getStarts,
      clearStart,
    },
    now: () => new Date(),
    newId,
  });
  return sessions;
}
