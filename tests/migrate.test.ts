// Creating and updating the tables without losing data.
import { readFileSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

import { inTransaction, type Db } from '@/lib/db/db';
import { migrate } from '@/lib/db/migrate';
import { migrations } from '@/lib/db/migrations';

import { emptyDb, testDb } from './helpers/test-db';

const version = (db: Db) =>
  db.all<{ user_version: number }>('PRAGMA user_version')[0]?.user_version;
const tables = (db: Db) =>
  db.all<{ name: string; sql: string }>(
    'SELECT name, sql FROM sqlite_master WHERE sql IS NOT NULL ORDER BY name',
  );
// Without comments and spaces, which differ after a column is added.
const plain = (sql: string) =>
  sql
    .replace(/--.*$/gm, '')
    // SQLite writes quotes around the name of a table that was renamed.
    .replaceAll('"', '')
    .replace(/\s+/g, ' ')
    .replace(/ ([,)])/g, '$1')
    .trim();

describe('migrate', () => {
  it('creates the approved schema', () => {
    const approved = emptyDb();
    approved.exec(readFileSync('design/schema.sql', 'utf8'));
    const real = tables(testDb()).map((t) => [t.name, plain(t.sql)]);
    expect(real).toEqual(tables(approved).map((t) => [t.name, plain(t.sql)]));
    expect(real).toHaveLength(7);
  });

  it('starts with default settings and one parachute', () => {
    const db = testDb();
    expect(db.all('SELECT theme, sound_enabled, last_dial_minutes FROM settings')).toEqual([
      { theme: 'system', sound_enabled: 1, last_dial_minutes: 45 },
    ]);
    expect(db.all('SELECT change, reason FROM parachute_events')).toEqual([
      { change: 1, reason: 'starting' },
    ]);
  });

  it('keeps all data and adds nothing when it runs again', () => {
    const db = testDb();
    db.run('UPDATE settings SET last_dial_minutes = 90');
    migrate(db);
    expect(db.all('SELECT last_dial_minutes AS m FROM settings')).toEqual([{ m: 90 }]);
    expect(db.all('SELECT id FROM parachute_events')).toHaveLength(1);
    expect(version(db)).toBe(migrations.length);
  });

  it('updates the data of version 0.3.0 without losing any, with the floating timer on', () => {
    const db = emptyDb();
    migrate(db, migrations.slice(0, 1));
    db.run("UPDATE settings SET theme = 'dark', sound_enabled = 0, last_dial_minutes = 90");
    db.run("INSERT INTO parachute_events (id, change, reason) VALUES ('used', -1, 'used')");
    migrate(db);
    expect(
      db.all('SELECT theme, sound_enabled, last_dial_minutes, floating_timer FROM settings'),
    ).toEqual([{ theme: 'dark', sound_enabled: 0, last_dial_minutes: 90, floating_timer: 1 }]);
    expect(db.all('SELECT id FROM parachute_events')).toHaveLength(2);
  });

  it('updates the data of version 0.4.0 with every row and link', () => {
    const db = emptyDb();
    migrate(db, migrations.slice(0, 2));
    db.run(
      `INSERT INTO routines (id, name, days, start_time, end_time)
       VALUES ('r1', 'Deep Work', '12345', '09:00', '11:00')`,
    );
    const add = (id: string, source: string, status: string, planned: number) =>
      db.run(
        `INSERT INTO focus_sessions (id, routine_id, source, status, planned_minutes, focused_seconds,
           suitcase_count, started_at, planned_end_at, ended_at, local_date)
         VALUES (?, ?, ?, ?, ?, 300, 4, '2026-12-30T08:00Z', '2026-12-30T09:00Z', '2026-12-30T09:00Z', '2026-12-30')`,
        [id, source === 'routine' ? 'r1' : null, source, status, planned],
      );
    add('a', 'dial', 'completed', 5);
    add('b', 'dial', 'parachute', 180);
    add('c', 'routine', 'interrupted', 900);
    add('d', 'dial', 'active', 45);
    db.run("INSERT INTO tower_floors (floor_date, session_id) VALUES ('2026-12-30', 'a')");
    db.run(
      "INSERT INTO parachute_events (id, change, reason, session_id) VALUES ('used-b', -1, 'used', 'b')",
    );
    // Only the columns that were there before the update.
    const columns = [
      'settings',
      'routines',
      'focus_sessions',
      'tower_floors',
      'parachute_events',
    ].map((table) => ({
      table,
      names: db
        .all<{ name: string }>(`SELECT name FROM pragma_table_info('${table}')`)
        .map(({ name }) => name)
        .join(', '),
    }));
    const all = () =>
      columns.map(({ table, names }) => db.all(`SELECT ${names} FROM ${table} ORDER BY 1`));
    const before = all();
    // The phone may have links switched on already. Dropping a table would then empty them.
    db.exec('PRAGMA foreign_keys = ON');
    migrate(db);
    expect(all()).toEqual(before);
    expect(db.all('PRAGMA foreign_key_check')).toEqual([]);
    expect(db.all('PRAGMA foreign_keys')).toEqual([{ foreign_keys: 1 }]);
  });

  it('updates the data of version 0.5.0 with every row, and nothing added to old locks', () => {
    const db = emptyDb();
    migrate(db, migrations.slice(0, 3));
    db.run(
      `INSERT INTO focus_sessions (id, source, status, planned_minutes, started_at, planned_end_at, local_date)
       VALUES ('a', 'dial', 'parachute', 720, '2026-12-30T08:00Z', '2026-12-30T20:00Z', '2026-12-30'),
              ('b', 'dial', 'active', 45, '2026-12-31T08:00Z', '2026-12-31T08:45Z', '2026-12-31')`,
    );
    db.run(
      `INSERT INTO parachute_events (id, change, reason, session_id, refill_month)
       VALUES ('used-a', -1, 'used', 'a', NULL), ('refill-2027-01', 1, 'refill', NULL, '2027-01')`,
    );
    const events = () =>
      db.all(
        'SELECT id, change, reason, session_id, refill_month, created_at FROM parachute_events ORDER BY id',
      );
    const before = events();
    migrate(db);
    expect(events()).toEqual(before);
    expect(before).toHaveLength(3);
    expect(db.all('SELECT id, planned_minutes, added_minutes, bag FROM focus_sessions')).toEqual([
      { id: 'a', planned_minutes: 720, added_minutes: 0, bag: null },
      { id: 'b', planned_minutes: 45, added_minutes: 0, bag: null },
    ]);
  });

  it('updates the data of version 0.6.0 without changing any, with no shields yet', () => {
    const db = emptyDb();
    migrate(db, migrations.slice(0, 4));
    db.run(
      `INSERT INTO focus_sessions (id, source, status, planned_minutes, added_minutes, bag, started_at, planned_end_at, local_date)
       VALUES ('a', 'dial', 'active', 45, 30, 2, '2026-12-31T08:00Z', '2026-12-31T09:15Z', '2026-12-31')`,
    );
    db.run("INSERT INTO tower_floors (floor_date, session_id) VALUES ('2026-12-30', 'a')");
    const all = () =>
      ['settings', 'routines', 'focus_sessions', 'tower_floors', 'parachute_events'].map((table) =>
        db.all(`SELECT * FROM ${table}`),
      );
    const before = all();
    migrate(db, migrations.slice(0, 5));
    expect(all()).toEqual(before);
    expect(db.all('SELECT * FROM shield_events')).toEqual([]);
  });

  it('updates the data of version 0.7.0 without changing any, also during a lock', () => {
    const db = emptyDb();
    migrate(db, migrations.slice(0, 5));
    db.run('UPDATE settings SET sound_enabled = 0, last_dial_minutes = 90');
    db.run(
      `INSERT INTO focus_sessions (id, source, status, planned_minutes, added_minutes, bag, started_at, planned_end_at, local_date)
       VALUES ('a', 'dial', 'active', 45, 30, 2, '2026-12-31T08:00Z', '2026-12-31T09:15Z', '2026-12-31')`,
    );
    db.run("INSERT INTO tower_floors (floor_date, session_id) VALUES ('2026-12-30', 'a')");
    db.run(
      "INSERT INTO shield_events (id, change, reason, earned_on) VALUES ('s', 1, 'streak', '2026-12-30')",
    );
    const all = () =>
      ['routines', 'tower_floors', 'parachute_events', 'shield_events'].map((table) =>
        db.all(`SELECT * FROM ${table}`),
      );
    const before = all();
    const [session] = db.all('SELECT * FROM focus_sessions');
    const [settings] = db.all('SELECT * FROM settings');
    migrate(db);
    expect(all()).toEqual(before);
    expect(db.all('SELECT * FROM focus_sessions')).toEqual([
      { ...(session as object), focus_minutes: null, break_minutes: null, cycles: null },
    ]);
    expect(db.all('SELECT * FROM settings')).toEqual([
      {
        ...(settings as object),
        is_pomodoro: 0,
        pomodoro_focus: 25,
        pomodoro_break: 5,
        pomodoro_cycles: 2,
      },
    ]);
  });

  it('refuses a step that breaks a link, and keeps the old data', () => {
    const db = testDb();
    const broken =
      "INSERT INTO tower_floors (floor_date, session_id) VALUES ('2027-01-01', 'none');";
    expect(() => migrate(db, [...migrations, broken])).toThrow('link');
    expect(db.all('SELECT floor_date FROM tower_floors')).toEqual([]);
    expect(version(db)).toBe(migrations.length);
  });

  it('undoes a step that fails halfway and keeps the old data', () => {
    const db = testDb();
    db.run('UPDATE settings SET last_dial_minutes = 90');
    const broken = [...migrations, 'CREATE TABLE extra (id TEXT); INSERT INTO missing VALUES (1);'];
    expect(() => migrate(db, broken)).toThrow();
    expect(version(db)).toBe(migrations.length);
    expect(tables(db).some((t) => t.name === 'extra')).toBe(false);
    expect(db.all('SELECT last_dial_minutes AS m FROM settings')).toEqual([{ m: 90 }]);
  });

  it('runs only the new steps on an update', () => {
    const db = testDb();
    migrate(db, [...migrations, 'CREATE TABLE extra (id TEXT);']);
    expect(version(db)).toBe(migrations.length + 1);
    expect(db.all('SELECT id FROM parachute_events')).toHaveLength(1);
  });

  it('refuses data from a newer version of the app', () => {
    const db = testDb();
    db.exec(`PRAGMA user_version = ${migrations.length + 1}`);
    expect(() => migrate(db)).toThrow('newer version');
  });

  it('checks links between tables', () => {
    const db = testDb();
    expect(() =>
      db.run("INSERT INTO tower_floors (floor_date, session_id) VALUES ('2027-01-01', 'none')"),
    ).toThrow();
  });
});

describe('inTransaction', () => {
  it('saves everything or nothing', () => {
    const db = testDb();
    expect(() =>
      inTransaction(db, () => {
        db.run('UPDATE settings SET last_dial_minutes = 5');
        throw new Error('stop');
      }),
    ).toThrow('stop');
    expect(db.all('SELECT last_dial_minutes AS m FROM settings')).toEqual([{ m: 45 }]);
  });
});
