// Reads the days of the streak: the ones that count, and the ones a shield saved.
import type { Db } from '../db/db';
import { addDays } from '../rules/calendar';
import { missedDays } from '../rules/streak';

/** The shields as they are on one day. */
interface ShieldsNow {
  /** The days they saved, oldest first. */
  saved: string[];
  held: number;
}

/** Creates the functions. */
export function createDays(db: Db) {
  const read = (sql: string) => db.all<{ day: string }>(sql).map(({ day }) => day);

  /** Days with a finished lock of 5 minutes or more. */
  const countedDays = () => read('SELECT floor_date AS day FROM tower_floors');

  /** Missed days up to this one that shields save, but that are not written down yet. */
  function unwrittenDays(until: string): string[] {
    return missedDays({
      days: countedDays(),
      saved: writtenDays(),
      earned: read("SELECT earned_on AS day FROM shield_events WHERE reason = 'streak'"),
      until,
    });
  }

  /** Days that used up a shield for good. */
  const writtenDays = () =>
    read("SELECT saved_day AS day FROM shield_events WHERE reason = 'used'");

  const heldShields = () =>
    db.all<{ held: number }>('SELECT COALESCE(SUM(change), 0) AS held FROM shield_events')[0]
      ?.held ?? 0;

  /** The shields today. Nothing is written, so a wrong date on the phone can't use them up. */
  function shieldsOn(today: string): ShieldsNow {
    // A lock that still runs may make its own day count, so that day isn't over yet.
    const running = read("SELECT local_date AS day FROM focus_sessions WHERE status = 'active'")[0];
    const until = addDays(running && running < today ? running : today, -1);
    const missed = unwrittenDays(until);
    return { saved: [...writtenDays(), ...missed].sort(), held: heldShields() - missed.length };
  }

  return { countedDays, writtenDays, unwrittenDays, heldShields, shieldsOn };
}
