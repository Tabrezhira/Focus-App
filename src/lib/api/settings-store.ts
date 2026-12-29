// Reads and saves the app's settings. The database is passed in, so it can be tested.
import type { Db } from '../db/db';

/** Light, dark, or the same as the phone. */
export type ThemeChoice = 'light' | 'dark' | 'system';

interface SettingsRow {
  theme: ThemeChoice;
  sound_enabled: number;
  last_dial_minutes: number;
}

/** Creates the settings functions. The table always has exactly one row. */
export function createSettings(db: Db) {
  function row(): SettingsRow {
    const found = db.all<SettingsRow>('SELECT * FROM settings')[0];
    if (!found) throw new Error('The settings are missing');
    return found;
  }

  function save(column: 'theme' | 'sound_enabled', value: string | number): void {
    db.run(`UPDATE settings SET ${column} = ?, updated_at = ? WHERE id = 1`, [
      value,
      new Date().toISOString(),
    ]);
  }

  return {
    theme: () => row().theme,
    saveTheme: (theme: ThemeChoice) => save('theme', theme),
    /** Dial clicks and vibration. */
    soundOn: () => row().sound_enabled === 1,
    saveSoundOn: (on: boolean) => save('sound_enabled', on ? 1 : 0),
    /** The length of the last lock. The dial starts there. */
    lastMinutes: () => row().last_dial_minutes,
  };
}
