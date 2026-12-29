// Rules for the lights around the countdown.

/** Lights in a full ring. */
export const RING_DOTS = 36;

/** How many lights are on. The last one stays on until the lock ends. */
export function litDots(remainingMs: number, totalMs: number): number {
  return Math.min(RING_DOTS, Math.max(0, Math.ceil((remainingMs / totalMs) * RING_DOTS)));
}
