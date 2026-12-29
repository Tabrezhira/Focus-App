// A real SQLite database in memory, behind the same interface the app uses.
import { DatabaseSync } from 'node:sqlite';

import type { Db } from '@/lib/db/db';
import { migrate } from '@/lib/db/migrate';

/** An empty database, before any migration. */
export function emptyDb(): Db {
  const sqlite = new DatabaseSync(':memory:', { enableForeignKeyConstraints: false });
  return {
    exec: (sql) => sqlite.exec(sql),
    run: (sql, params = []) => Number(sqlite.prepare(sql).run(...params).changes),
    all: <T>(sql: string, params: (string | number | null)[] = []) =>
      sqlite.prepare(sql).all(...params) as T[],
  };
}

/** A database with all migrations done. */
export function testDb(): Db {
  const db = emptyDb();
  migrate(db);
  return db;
}
