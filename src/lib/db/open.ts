// Opens the database on the phone.
import { openDatabaseSync } from 'expo-sqlite';

import type { Db, DbValue } from './db';
import { migrate } from './migrate';

let opened: Db | undefined;

/** Returns the app's database, opened and up to date. */
export function openDb(): Db {
  if (opened) return opened;
  const sqlite = openDatabaseSync('focus-app.db');
  const db: Db = {
    exec: (sql) => sqlite.execSync(sql),
    run: (sql, params: DbValue[] = []) => sqlite.runSync(sql, params).changes,
    all: <T>(sql: string, params: DbValue[] = []) => sqlite.getAllSync<T>(sql, params),
  };
  migrate(db);
  opened = db;
  return db;
}
