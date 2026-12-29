// Checks and formats what the lock module reports. No native code, so it can be unit tested.
import { z } from 'zod';

const lockStatusSchema = z.object({
  /** Session that is running, or null. */
  id: z.string().nullable(),
  remainingMs: z.number().nonnegative(),
  /** Times a blocked app was covered. */
  blocksShown: z.number().int().nonnegative(),
  /** More than 1 means the phone stopped the service or was restarted. */
  serviceStarts: z.number().int().nonnegative(),
  /** Longest time between two checks while the screen was on. */
  longestGapMs: z.number().nonnegative(),
});

/** State of the lock, plus the figures the blocking test needs. */
export type LockStatus = z.infer<typeof lockStatusSchema>;

const endingSchema = z.object({
  id: z.string(),
  reason: z.enum(['completed', 'parachute', 'interrupted']),
  focusedMs: z.number(),
  /** The phone's clock when the lock ended. */
  endedAt: z.number(),
});

/** How a lock ended, until the app has saved it. */
export type Ending = z.infer<typeof endingSchema>;

/** Checks the endings from the lock module. Throws if one isn't valid. */
export function parseEndings(value: unknown): Ending[] {
  return z.array(endingSchema).parse(value);
}

/** Checks a status from the lock module. Throws if it isn't valid. */
export function parseLockStatus(value: unknown): LockStatus {
  return lockStatusSchema.parse(value);
}

/** Formats time left as minutes and seconds, rounded up so it never shows 0:00 early. */
export function formatRemaining(ms: number): string {
  const total = Math.ceil(ms / 1000);
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
}
