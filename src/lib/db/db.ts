// The small set of database calls the app uses. The phone and the tests each supply their own version.

/** A value that can be saved in a table. */
export type DbValue = string | number | null;

/** An open SQLite database. */
export interface Db {
  /** Runs one or more statements without values. */
  exec(sql: string): void;
  /** Runs one statement and returns how many rows changed. */
  run(sql: string, params?: DbValue[]): number;
  /** Returns all rows. */
  all<T>(sql: string, params?: DbValue[]): T[];
}

/** Runs all the work inside one transaction: everything is saved, or nothing. */
export function inTransaction<T>(db: Db, work: () => T): T {
  db.exec('BEGIN IMMEDIATE');
  try {
    const result = work();
    db.exec('COMMIT');
    return result;
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
}
