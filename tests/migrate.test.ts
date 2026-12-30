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
    .replace(/\s+/g, ' ')
    .replace(/ ([,)])/g, '$1')
    .trim();

describe('migrate', () => {
  it('creates the approved schema', () => {
    const approved = emptyDb();
    approved.exec(readFileSync('design/schema.sql', 'utf8'));
    const real = tables(testDb()).map((t) => [t.name, plain(t.sql)]);
    expect(real).toEqual(tables(approved).map((t) => [t.name, plain(t.sql)]));
    expect(real).toHaveLength(6);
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
