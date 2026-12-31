// Brings the tables up to date when the app opens, without losing data.
import { inTransaction, type Db } from './db';
import { migrations } from './migrations';

/** Runs each new step in its own transaction. The number of finished steps is kept in user_version. */
export function migrate(db: Db, steps: readonly string[] = migrations): void {
  const done = db.all<{ user_version: number }>('PRAGMA user_version')[0]?.user_version ?? 0;
  if (done > steps.length) {
    throw new Error('This data was saved by a newer version of the app');
  }
  // Links are off while tables change, or removing an old table would empty every link to it.
  // They can't be switched inside a transaction.
  db.exec('PRAGMA foreign_keys = OFF');
  steps.slice(done).forEach((sql, i) => {
    inTransaction(db, () => {
      db.exec(sql);
      if (db.all('PRAGMA foreign_key_check').length > 0) {
        throw new Error('This update would break a link between tables');
      }
      db.exec(`PRAGMA user_version = ${done + i + 1}`);
    });
  });
  db.exec('PRAGMA foreign_keys = ON');
}
