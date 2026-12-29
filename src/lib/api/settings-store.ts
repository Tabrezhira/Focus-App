// Reads and saves the app's settings. The database is passed in, so it can be tested.
import type { Db } from '../db/db';

/** Light, dark, or the same as the phone. */
export type ThemeChoice = 'light' | 'dark' | 'system';

/** Creates the settings functions. The table always has exactly one row. */
export function createSettings(db: Db) {
  return {
    theme: (): ThemeChoice =>
      db.all<{ theme: ThemeChoice }>('SELECT theme FROM settings')[0]?.theme ?? 'system',
    saveTheme: (theme: ThemeChoice): void => {
      db.run('UPDATE settings SET theme = ?, updated_at = ? WHERE id = 1', [
        theme,
        new Date().toISOString(),
      ]);
    },
  };
}
