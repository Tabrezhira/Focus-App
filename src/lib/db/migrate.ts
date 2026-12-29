// Brings the tables up to date when the app opens, without losing data.
import { inTransaction, type Db } from './db';
import { migrations } from './migrations';

/** Runs each new step in its own transaction. The number of finished steps is kept in user_version. */
export function migrate(db: Db, steps: readonly string[] = migrations): void {
  const done = db.all<{ user_version: number }>('PRAGMA user_version')[0]?.user_version ?? 0;
  if (done > steps.length) {
    throw new Error('This data was saved by a newer version of the app');
  }
  steps.slice(done).forEach((sql, i) => {
    inTransaction(db, () => {
      db.exec(sql);
      db.exec(`PRAGMA user_version = ${done + i + 1}`);
    });
  });
  // Off by default in SQLite, and it can't be switched inside a transaction.
  db.exec('PRAGMA foreign_keys = ON');
}
