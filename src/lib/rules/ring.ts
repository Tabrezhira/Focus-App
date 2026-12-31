// Rules for the lights around the seconds. They go out one by one.

/** Lights in the full square. */
export const RING_DOTS = 36;

/** How many lights are on. The last one stays on until the lock ends. */
export function litDots(remainingMs: number, totalMs: number): number {
  return Math.min(RING_DOTS, Math.max(0, Math.ceil((remainingMs / totalMs) * RING_DOTS)));
}

/** Where light number `index` is on the edge of a square, clockwise from the middle of the top. */
export function dotPlace(index: number, size: number): { x: number; y: number } {
  const along = size / 2 + (index / RING_DOTS) * 4 * size;
  const side = Math.floor(along / size) % 4;
  const rest = along % size;
  if (side === 0) return { x: rest, y: 0 };
  if (side === 1) return { x: size, y: rest };
  if (side === 2) return { x: size - rest, y: size };
  return { x: 0, y: size - rest };
}
