// Routines on the phone: the routine rules joined to the real database, lock and clock.
import { openDb } from '../db/open';
import { getLockStatus, setRoutines } from './lock';
import { newId } from './new-id';
import { createRoutines } from './routine-store';

let routines: ReturnType<typeof createRoutines> | undefined;

/** Returns the routine functions. */
export function getRoutines() {
  routines ??= createRoutines({
    db: openDb(),
    now: () => new Date(),
    newId,
    isLocked: () => getLockStatus().id !== null,
    send: setRoutines,
  });
  return routines;
}
