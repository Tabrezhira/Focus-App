// Checks and sorts the list of installed apps. No native code, so it can be unit tested.
import { z } from 'zod';

const appSchema = z.object({
  /** Android's own name for the app, for example com.example.maps. */
  id: z.string(),
  name: z.string(),
});

/** An app that can be packed. */
export type InstalledApp = z.infer<typeof appSchema>;

/** Checks the list from the lock module and sorts it by name. */
export function parseApps(value: unknown): InstalledApp[] {
  const byName = new Intl.Collator('en', { sensitivity: 'base' });
  return z
    .array(appSchema)
    .parse(value)
    .sort((a, b) => byName.compare(a.name, b.name));
}
