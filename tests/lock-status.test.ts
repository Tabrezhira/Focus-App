import { expect, it } from 'vitest';

import { formatRemaining, parseLockStatus } from '@/lib/api/lock-status';

const status = {
  isActive: true,
  remainingMs: 1000,
  blocksShown: 2,
  serviceStarts: 1,
  longestGapMs: 600,
};

it('accepts a valid status from the lock module', () => {
  expect(parseLockStatus(status)).toEqual(status);
});

it('rejects a status with a missing or negative value', () => {
  expect(() => parseLockStatus({ ...status, remainingMs: -1 })).toThrow();
  expect(() => parseLockStatus({ isActive: true })).toThrow();
});

it.each([
  [0, '0:00'],
  [1, '0:01'],
  [60_000, '1:00'],
  [119_001, '2:00'],
  [2_700_000, '45:00'],
  [10_800_000, '180:00'],
])('shows %i ms as %s', (ms, text) => {
  expect(formatRemaining(ms)).toBe(text);
});
