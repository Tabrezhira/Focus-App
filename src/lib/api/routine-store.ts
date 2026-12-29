// Saves routines, and sends the ones that are switched on to the lock module, which starts them.
import type { Db } from '../db/db';
import { cleanName, problemWith, type RoutineDraft } from '../rules/routines';
import type { RoutineToRun } from './lock';

/** A saved routine. */
export interface Routine extends RoutineDraft {
  id: string;
  isActive: boolean;
}

interface RoutineRow {
  id: string;
  name: string;
  days: string;
  start_time: string;
  end_time: string;
  is_active: number;
  updated_at: string;
}

interface Needs {
  db: Db;
  now: () => Date;
  newId: () => string;
  isLocked: () => boolean;
  /** Replaces the lock module's list. */
  send: (routines: RoutineToRun[]) => void;
}

const toRoutine = (row: RoutineRow): Routine => ({
  id: row.id,
  name: row.name,
  days: [...row.days].map(Number),
  start: row.start_time,
  end: row.end_time,
  isActive: row.is_active === 1,
});

/** Creates the routine functions. Saving and switching on return the problem to show, or null if it worked. */
export function createRoutines({ db, now, newId, isLocked, send }: Needs) {
  const rows = () =>
    db.all<RoutineRow>('SELECT * FROM routines ORDER BY start_time, created_at, id');

  const list = (): Routine[] => rows().map(toRoutine);

  /** The other routines that are switched on. Only these can be in the way. */
  const activeExcept = (id?: string) => list().filter((r) => r.isActive && r.id !== id);

  /** Sends the whole list. Also done when the app opens, in case it stopped between saving and sending. */
  function sendAll(): void {
    const active = rows().filter((row) => row.is_active === 1);
    send(
      active.map((row) => {
        const { id, name, days, start, end } = toRoutine(row);
        return { id, name, days, start, end, since: new Date(row.updated_at).getTime() };
      }),
    );
  }

  // The Lock screen already keeps the pages closed. This is for a lock that starts while one is open.
  function refuseDuringLock(): void {
    if (isLocked()) throw new Error("Routines can't change during a lock");
  }

  /** Why a draft can't be saved, or null if it can. Overlaps don't matter for a routine that is switched off. */
  function problem(draft: RoutineDraft, id?: string): string | null {
    const isActive = id ? list().find((r) => r.id === id)?.isActive : true;
    return problemWith(draft, isActive ? activeExcept(id) : []);
  }

  /** Saves a new routine, switched on, or changes the one with this id. */
  function save(draft: RoutineDraft, id?: string): string | null {
    refuseDuringLock();
    const found = problem(draft, id);
    if (found) return found;
    const time = now().toISOString();
    const days = [...draft.days].sort((a, b) => a - b).join('');
    const values = [cleanName(draft.name), days, draft.start, draft.end, time];
    if (id) {
      db.run(
        'UPDATE routines SET name = ?, days = ?, start_time = ?, end_time = ?, updated_at = ? WHERE id = ?',
        [...values, id],
      );
    } else {
      db.run(
        `INSERT INTO routines (name, days, start_time, end_time, updated_at, created_at, id)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [...values, time, newId()],
      );
    }
    sendAll();
    return null;
  }

  /** Switches a routine on or off. */
  function setActive(id: string, isActive: boolean): string | null {
    refuseDuringLock();
    const routine = list().find((r) => r.id === id);
    if (!routine || routine.isActive === isActive) return null;
    const found = isActive ? problemWith(routine, activeExcept(id)) : null;
    if (found) return found;
    db.run('UPDATE routines SET is_active = ?, updated_at = ? WHERE id = ?', [
      isActive ? 1 : 0,
      now().toISOString(),
      id,
    ]);
    sendAll();
    return null;
  }

  /** Deletes a routine. Its past sessions and floors stay. */
  function remove(id: string): void {
    refuseDuringLock();
    db.run('DELETE FROM routines WHERE id = ?', [id]);
    sendAll();
  }

  return { list, problem, save, setActive, remove, sendAll };
}
