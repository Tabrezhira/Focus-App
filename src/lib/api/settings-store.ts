// Reads and saves the app's settings. The database is passed in, so it can be tested.
import type { Db } from '../db/db';
import type { Pomodoro } from '../rules/pomodoro';

/** Light, dark, or the same as the phone. */
export type ThemeChoice = 'light' | 'dark' | 'system';

interface SettingsRow {
  theme: ThemeChoice;
  sound_enabled: number;
  last_dial_minutes: number;
  floating_timer: number;
  is_pomodoro: number;
  pomodoro_focus: number;
  pomodoro_break: number;
  pomodoro_cycles: number;
}

/** The part of the lock module that needs settings. */
interface LockModule {
  setFloatingTimer(on: boolean): void;
  setMessageSound(on: boolean): void;
}

/** Creates the settings functions. The table always has exactly one row. */
export function createSettings(db: Db, lock: LockModule) {
  function row(): SettingsRow {
    const found = db.all<SettingsRow>('SELECT * FROM settings')[0];
    if (!found) throw new Error('The settings are missing');
    return found;
  }

  function save(
    column: 'theme' | 'sound_enabled' | 'floating_timer' | 'is_pomodoro',
    value: string | number,
  ): void {
    db.run(`UPDATE settings SET ${column} = ?, updated_at = ? WHERE id = 1`, [
      value,
      new Date().toISOString(),
    ]);
  }

  const soundOn = () => row().sound_enabled === 1;
  const floatingTimerOn = () => row().floating_timer === 1;

  return {
    theme: () => row().theme,
    saveTheme: (theme: ThemeChoice) => save('theme', theme),
    /** Clicks and vibration while choosing a length, and the sound of messages about breaks. */
    soundOn,
    saveSoundOn: (on: boolean) => {
      save('sound_enabled', on ? 1 : 0);
      lock.setMessageSound(on);
    },
    /** The countdown on top of other apps during a lock. */
    floatingTimerOn,
    saveFloatingTimerOn: (on: boolean) => {
      save('floating_timer', on ? 1 : 0);
      lock.setFloatingTimer(on);
    },
    /** Gives the lock module its settings again. It keeps its own copy, because it works while the app is closed. */
    send: () => {
      lock.setFloatingTimer(floatingTimerOn());
      lock.setMessageSound(soundOn());
    },
    /** The length of the last lock. The Start page opens with it. */
    lastMinutes: () => row().last_dial_minutes,
    /** True if the Start page opens with Pomodoro. */
    isPomodoro: () => row().is_pomodoro === 1,
    saveIsPomodoro: (on: boolean) => save('is_pomodoro', on ? 1 : 0),
    pomodoro: (): Pomodoro => {
      const { pomodoro_focus, pomodoro_break, pomodoro_cycles } = row();
      return { focus: pomodoro_focus, rest: pomodoro_break, cycles: pomodoro_cycles };
    },
    savePomodoro: ({ focus, rest, cycles }: Pomodoro) => {
      db.run(
        `UPDATE settings SET pomodoro_focus = ?, pomodoro_break = ?, pomodoro_cycles = ?, updated_at = ?
         WHERE id = 1`,
        [focus, rest, cycles, new Date().toISOString()],
      );
    },
  };
}
