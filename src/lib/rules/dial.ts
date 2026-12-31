// Rules for the round dial: where its marks are, and which one a turning finger reaches. Angles are in degrees.

/** The marks go from the bottom left, over the top, to the bottom right. */
const FROM = -210;
const WIDE = 240;

/** The angle of a point around the middle, clockwise from the right. */
export const angleAt = (x: number, y: number): number => (Math.atan2(y, x) * 180) / Math.PI;

/** The angle of a mark. */
export const dialAngle = (index: number, count: number): number =>
  FROM + (WIDE * index) / (count - 1);

/** Where a mark is, from the middle. */
export function dialPoint(index: number, count: number, radius: number): { x: number; y: number } {
  const angle = (dialAngle(index, count) * Math.PI) / 180;
  return { x: radius * Math.cos(angle), y: radius * Math.sin(angle) };
}

/** A finger on the dial. The place is a mark, or somewhere between two. */
export interface Turn {
  angle: number;
  place: number;
}

/** The finger may come down anywhere. Only its movement counts. */
export const startTurn = (angle: number, place: number): Turn => ({ angle, place });

/** Follows the finger. At an end it stays there, so turning back works at once. */
export function turnTo(turn: Turn, angle: number, count: number): Turn {
  // The short way around, also where 180 becomes -180.
  const moved = ((angle - turn.angle + 540) % 360) - 180;
  const place = turn.place + (moved * (count - 1)) / WIDE;
  return { angle, place: Math.min(count - 1, Math.max(0, place)) };
}
