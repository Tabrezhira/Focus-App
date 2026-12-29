// Helpers for trying the app on the phone. Removed with the test screen in task 14.
import { isTestVersion } from '@/lib/is-test-version';
import { openDb } from '../db/open';
import { getSessions } from './sessions';

/** Gives a parachute if none is left. Only in the test version. */
export function addTestParachute(): void {
  if (!isTestVersion || getSessions().parachutes().held > 0) return;
  openDb().run("INSERT INTO parachute_events (id, change, reason) VALUES (?, 1, 'starting')", [
    `test-${Date.now()}`,
  ]);
}
