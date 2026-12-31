// The square numbers.
import { expect, it } from 'vitest';

import { coverParts, pixelPath, pixelWidth } from '@/lib/rules/pixels';

it('has a drawing for every character the app shows', () => {
  for (const character of '0123456789:FOCUS') expect(pixelPath(character)).not.toBe('');
  expect(() => pixelPath('?')).toThrow();
});

it('knows how wide a text is, in squares', () => {
  expect(pixelWidth('0')).toBe(3);
  // Four numbers of 3, a colon of 1 and a space of 1 between each.
  expect(pixelWidth('00:45')).toBe(17);
});

it('joins squares next to each other into one part', () => {
  // The number 7: a full top row, then the right side.
  expect(pixelPath('7')).toBe('M0 0h3v1h-3ZM2 1h1v1h-1ZM2 2h1v1h-1ZM2 3h1v1h-1ZM2 4h1v1h-1Z');
});

it('covers a whole grid, with each square once and none of the parts empty', () => {
  for (const [columns, rows] of [
    [17, 5],
    [9, 8],
    [48, 1],
  ] as const) {
    const parts = coverParts(columns, rows, 8);
    const squares = parts.flatMap((part) => part.match(/M\S+ [^h]+/g) ?? []);
    expect(squares).toHaveLength(columns * rows);
    expect(new Set(squares).size).toBe(squares.length);
    expect(parts.every((part) => part !== '')).toBe(true);
  }
});
