// Stats on the phone: the reading rules joined to the real database and clock.
import { openDb } from '../db/open';
import { getSessions } from './sessions';
import { createStats } from './stats-store';

let stats: ReturnType<typeof createStats> | undefined;

/** Returns the functions for Stats, the Streak page and the Done page. */
export function getStats() {
  stats ??= createStats({
    db: openDb(),
    sync: () => getSessions().sync(),
    now: () => new Date(),
  });
  return stats;
}
