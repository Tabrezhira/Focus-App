// How long things move, rules 201 and 204.
import { expect, it } from 'vitest';

import { motionMs, sideOf } from '@/lib/rules/motion';

it('moves for 120 to 250 milliseconds', () => {
  for (const speed of ['press', 'small', 'page'] as const) {
    expect(motionMs(speed, false)).toBeGreaterThanOrEqual(120);
    expect(motionMs(speed, false)).toBeLessThanOrEqual(250);
  }
});

it('takes a little longer to turn one state into another, but never half a second', () => {
  expect(motionMs('turn', false)).toBeGreaterThan(250);
  expect(motionMs('turn', false)).toBeLessThan(500);
  expect(motionMs('turn', true)).toBe(0);
});

it('changes at once if the phone asks for less motion', () => {
  expect(motionMs('page', true)).toBe(0);
  expect(motionMs('press', true)).toBe(0);
});

it('brings a page from the side where its button is', () => {
  expect(sideOf('stats', 'start')).toBe(1);
  expect(sideOf('routines', 'bags')).toBe(1);
  expect(sideOf('bags', 'routines')).toBe(-1);
  expect(sideOf('start', 'stats')).toBe(-1);
});
