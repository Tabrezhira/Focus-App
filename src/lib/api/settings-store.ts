// Reads and saves the app's settings. The database is passed in, so it can be tested.
import type { Db } from '../db/db';

/** Light, dark, or the same as the phone. */
export type ThemeChoice = 'light' | 'dark' | 'system';

interface SettingsRow {
  theme: ThemeChoice;
  sound_enabled: number;
  last_dial_minutes: number;
  floating_timer: number;
}

/** The part of the lock module that needs a setting. */
interface LockModule {
  setFloatingTimer(on: boolean): void;
}

/** Creates the settings functions. The table always has exactly one row. */
export function createSettings(db: Db, lock: LockModule) {
  function row(): SettingsRow {
    const found = db.all<SettingsRow>('SELECT * FROM settings')[0];
    if (!found) throw new Error('The settings are missing');
    return found;
  }

  function save(
    column: 'theme' | 'sound_enabled' | 'floating_timer',
    value: string | number,
  ): void {
    db.run(`UPDATE settings SET ${column} = ?, updated_at = ? WHERE id = 1`, [
      value,
      new Date().toISOString(),
    ]);
  }

  const floatingTimerOn = () => row().floating_timer === 1;

  return {
    theme: () => row().theme,
    saveTheme: (theme: ThemeChoice) => save('theme', theme),
    /** Clicks and vibration while choosing a length. */
    soundOn: () => row().sound_enabled === 1,
    saveSoundOn: (on: boolean) => save('sound_enabled', on ? 1 : 0),
    /** The countdown on top of other apps during a lock. */
    floatingTimerOn,
    saveFloatingTimerOn: (on: boolean) => {
      save('floating_timer', on ? 1 : 0);
      lock.setFloatingTimer(on);
    },
    /** Gives the lock module its settings again. It keeps its own copy, because it works while the app is closed. */
    send: () => lock.setFloatingTimer(floatingTimerOn()),
    /** The length of the last lock. The Start page opens with it. */
    lastMinutes: () => row().last_dial_minutes,
  };
}
