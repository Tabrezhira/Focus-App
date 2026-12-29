// Checks and formats what the lock module reports. No native code, so it can be unit tested.
import { z } from 'zod';

const lockStatusSchema = z.object({
  /** Session that is running, or null. */
  id: z.string().nullable(),
  remainingMs: z.number().nonnegative(),
});

/** State of the lock. */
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

const startSchema = z.object({
  /** The lock's id, which becomes the session's id. */
  id: z.string(),
  routineId: z.string(),
  startedAt: z.number(),
  durationMs: z.number().positive(),
  suitcaseCount: z.number().int().nonnegative(),
  /** The day on the phone's calendar when it started. */
  localDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});

/** A lock that a routine started, until the app has saved it. */
export type RoutineStart = z.infer<typeof startSchema>;

/** Checks the starts from the lock module. Throws if one isn't valid. */
export function parseStarts(value: unknown): RoutineStart[] {
  return z.array(startSchema).parse(value);
}

/** Checks a status from the lock module. Throws if it isn't valid. */
export function parseLockStatus(value: unknown): LockStatus {
  return lockStatusSchema.parse(value);
}

/** Formats time left as minutes and seconds, rounded up so it never shows 0:00 early. Over 3 hours it adds hours. */
export function formatRemaining(ms: number): string {
  const total = Math.ceil(ms / 1000);
  const two = (n: number) => String(n).padStart(2, '0');
  const minutes = Math.floor(total / 60);
  if (total <= 180 * 60) return `${minutes}:${two(total % 60)}`;
  return `${Math.floor(minutes / 60)}:${two(minutes % 60)}:${two(total % 60)}`;
}
