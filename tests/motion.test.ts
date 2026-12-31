// How long things move, rules 201 and 204.
import { expect, it } from 'vitest';

import { MOTION, motionMs } from '@/lib/rules/motion';

it('moves for 120 to 250 milliseconds', () => {
  for (const speed of Object.keys(MOTION) as (keyof typeof MOTION)[]) {
    expect(motionMs(speed, false)).toBeGreaterThanOrEqual(120);
    expect(motionMs(speed, false)).toBeLessThanOrEqual(250);
  }
});

it('changes at once if the phone asks for less motion', () => {
  expect(motionMs('page', true)).toBe(0);
  expect(motionMs('press', true)).toBe(0);
});
