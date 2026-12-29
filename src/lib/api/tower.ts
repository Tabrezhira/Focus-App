// The Tower on the phone: its rules joined to the real database and clock.
import { openDb } from '../db/open';
import { getSessions } from './sessions';
import { createTower } from './tower-store';

let tower: ReturnType<typeof createTower> | undefined;

/** Returns the Tower functions. */
export function getTower() {
  tower ??= createTower({
    db: openDb(),
    sync: () => getSessions().sync(),
    now: () => new Date(),
  });
  return tower;
}
