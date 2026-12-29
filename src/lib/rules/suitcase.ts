// Rules for the Suitcase.

/** Most apps that can be packed. */
export const MAX_APPS = 4;

/** Packs an app. Returns null if the Suitcase is full. */
export function addApp(packed: string[], app: string): string[] | null {
  if (packed.includes(app)) return packed;
  return packed.length < MAX_APPS ? [...packed, app] : null;
}
