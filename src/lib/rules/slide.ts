// Rules for a button that must be slid from one side to the other.

/** A finger this close to the end has reached it. */
const NEAR = 4;

/** Where the knob is after the finger moved this far. It can't leave the track. */
export function slideTo(moved: number, track: number): number {
  return Math.min(track, Math.max(0, moved));
}

/** True only at the end of the track. */
export function isAtEnd(moved: number, track: number): boolean {
  return track > NEAR && moved >= track - NEAR;
}
