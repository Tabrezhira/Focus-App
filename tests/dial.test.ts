// Turning the round dial on Stats.
import { describe, expect, it } from 'vitest';

import { angleAt, dialAngle, dialPoint, startTurn, turnTo } from '@/lib/rules/dial';

it('knows the angle of a finger around the middle, clockwise from the right', () => {
  expect(angleAt(10, 0)).toBe(0);
  expect(angleAt(0, 10)).toBe(90);
  expect(angleAt(-10, 0)).toBe(180);
  expect(angleAt(0, -10)).toBe(-90);
});

it('spreads the bars from the bottom left over the top to the bottom right', () => {
  expect(dialAngle(0, 24)).toBe(-210);
  expect(dialAngle(23, 24)).toBe(30);
  const middle = dialPoint(5, 11, 100);
  expect(middle.x).toBeCloseTo(0);
  expect(middle.y).toBeCloseTo(-100);
});

describe('turning', () => {
  /** Moves a finger through these angles and returns the bar after each. */
  const turn = (from: number, count: number, angles: number[]) => {
    const [first = 0, ...rest] = angles;
    let state = startTurn(first, from);
    return rest.map((angle) => {
      state = turnTo(state, angle, count);
      return Math.round(state.place);
    });
  };

  it('moves by one bar for each step around, both ways', () => {
    // 12 bars over 240 degrees are 21.8 degrees each.
    expect(turn(5, 12, [0, 22, 44, 22, 0, -22])).toEqual([6, 7, 6, 5, 4]);
  });

  it('goes on past the point where angles start again', () => {
    expect(turn(5, 12, [170, -168, -146])).toEqual([6, 7]);
    expect(turn(5, 12, [-170, 168])).toEqual([4]);
  });

  it('stops at both ends, and comes back at once', () => {
    expect(turn(11, 12, [0, 60, 120, 98])).toEqual([11, 11, 10]);
    expect(turn(0, 12, [0, -60, -38])).toEqual([0, 1]);
  });
});
