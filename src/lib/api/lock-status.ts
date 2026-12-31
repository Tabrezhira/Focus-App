// Checks and formats what the lock module reports. No native code, so it can be unit tested.
import { z } from 'zod';

const lockStatusSchema = z.object({
  /** Session that is running, or null. */
  id: z.string().nullable(),
  remainingMs: z.number().nonnegative(),
  /** Minutes the running lock was made longer. */
  addedMinutes: z.number().int().min(0).max(60),
  /** The part that is going on, or null without a lock. A normal lock is one focus part. */
  part: z
    .object({
      isBreak: z.boolean(),
      /** From 1. A break belongs to the cycle before it. */
      cycle: z.number().int().positive(),
      remainingMs: z.number().nonnegative(),
    })
    .nullable(),
});

/** State of the lock. */
export type LockStatus = z.infer<typeof lockStatusSchema>;

const endingSchema = z.object({
  id: z.string(),
  reason: z.enum(['completed', 'parachute', 'interrupted']),
  /** Without the breaks of a Pomodoro. */
  focusedMs: z.number(),
  /** The phone's clock when the lock ended. */
  endedAt: z.number(),
  /** Minutes the lock was made longer. */
  addedMinutes: z.number().int().min(0).max(60),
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
  /** The bag that was used, or null if the start was saved before there were 3. */
  bag: z.number().int().min(1).max(3).nullable(),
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

/** The time left for a screen reader, for example "4 hours 50 minutes left". Hours only above 3 hours. */
export function spokenRemaining(ms: number): string {
  const total = Math.ceil(ms / 60_000);
  const count = (n: number, unit: string) => (n === 0 ? '' : `${n} ${unit}${n === 1 ? '' : 's'} `);
  if (total <= 180) return `${count(total, 'minute') || '0 minutes '}left`;
  return `${count(Math.floor(total / 60), 'hour')}${count(total % 60, 'minute')}left`;
}

/** Formats time left as minutes and seconds, rounded up so it never shows 0:00 early. Over 3 hours it adds hours. */
export function formatRemaining(ms: number): string {
  const total = Math.ceil(ms / 1000);
  const two = (n: number) => String(n).padStart(2, '0');
  const minutes = Math.floor(total / 60);
  if (total <= 180 * 60) return `${minutes}:${two(total % 60)}`;
  return `${Math.floor(minutes / 60)}:${two(minutes % 60)}:${two(total % 60)}`;
}
