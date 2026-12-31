// The app's settings on the phone.
import { openDb } from '../db/open';
import { setFloatingTimer, setMessageSound } from './lock';
import { createSettings } from './settings-store';

let settings: ReturnType<typeof createSettings> | undefined;

/** Returns the settings functions. The database opens on the first call. */
export function getSettings() {
  settings ??= createSettings(openDb(), { setFloatingTimer, setMessageSound });
  return settings;
}
