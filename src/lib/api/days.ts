// Reads the days of the streak: the ones that count, and the ones a shield saved.
import type { Db } from '../db/db';

/** Creates the two functions. */
export function createDays(db: Db) {
  return {
    /** Days with a finished lock of 5 minutes or more. */
    countedDays: () =>
      db.all<{ day: string }>('SELECT floor_date AS day FROM tower_floors').map(({ day }) => day),
    /** Missed days that a shield saved. */
    savedDays: () =>
      db
        .all<{ day: string }>("SELECT saved_day AS day FROM shield_events WHERE reason = 'used'")
        .map(({ day }) => day),
  };
}
