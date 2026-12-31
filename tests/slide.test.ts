// Slide to start: only the very end counts.
import { expect, it } from 'vitest';

import { isAtEnd, slideTo } from '@/lib/rules/slide';

it('follows the finger, but stays on the track', () => {
  expect(slideTo(-20, 200)).toBe(0);
  expect(slideTo(80, 200)).toBe(80);
  expect(slideTo(500, 200)).toBe(200);
});

it('counts only at the end', () => {
  expect([0, 100, 180, 190, 200].map((moved) => isAtEnd(moved, 200))).toEqual([
    false,
    false,
    false,
    false,
    true,
  ]);
  // A finger that is almost there, within a few points.
  expect(isAtEnd(197, 200)).toBe(true);
});

it('never counts before the track is measured', () => {
  expect(isAtEnd(0, 0)).toBe(false);
});
