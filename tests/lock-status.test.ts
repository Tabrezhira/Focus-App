import { expect, it } from 'vitest';

import { formatRemaining, parseEndings, parseLockStatus } from '@/lib/api/lock-status';

const status = {
  id: 'a',
  remainingMs: 1000,
  blocksShown: 2,
  serviceStarts: 1,
  longestGapMs: 600,
};

it('accepts a valid status from the lock module', () => {
  expect(parseLockStatus(status)).toEqual(status);
});

it('accepts a status without a lock', () => {
  expect(parseLockStatus({ ...status, id: null }).id).toBeNull();
});

it('reads endings and refuses an unknown reason', () => {
  const ending = { id: 'a', reason: 'parachute', focusedMs: 1000, endedAt: 1_800_000_000_000 };
  expect(parseEndings([ending])).toEqual([ending]);
  expect(() => parseEndings([{ ...ending, reason: 'cancelled' }])).toThrow();
});

it('rejects a status with a missing or negative value', () => {
  expect(() => parseLockStatus({ ...status, remainingMs: -1 })).toThrow();
  expect(() => parseLockStatus({ id: 'a' })).toThrow();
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
