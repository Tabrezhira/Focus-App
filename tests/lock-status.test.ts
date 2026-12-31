// What the lock module reports, and the countdown text.
import { expect, it } from 'vitest';

import {
  formatRemaining,
  parseEndings,
  parseLockStatus,
  parseStarts,
  spokenRemaining,
} from '@/lib/api/lock-status';

const part = { isBreak: true, cycle: 1, remainingMs: 500 };
const status = { id: 'a', remainingMs: 1000, addedMinutes: 15, part };

it('accepts a valid status from the lock module', () => {
  expect(parseLockStatus(status)).toEqual(status);
});

it('accepts a status without a lock', () => {
  expect(parseLockStatus({ ...status, id: null, part: null }).id).toBeNull();
});

it('reads endings and refuses an unknown reason', () => {
  const ending = {
    id: 'a',
    reason: 'parachute',
    focusedMs: 1000,
    endedAt: 1_800_000_000_000,
    addedMinutes: 0,
  };
  expect(parseEndings([ending])).toEqual([ending]);
  expect(() => parseEndings([{ ...ending, reason: 'cancelled' }])).toThrow();
});

it.each([
  [1, '1 minute left'],
  [180, '180 minutes left'],
  [181, '3 hours 1 minute left'],
  [240, '4 hours left'],
  [290, '4 hours 50 minutes left'],
])('tells a screen reader %i minutes as "%s"', (minutes, text) => {
  expect(spokenRemaining(minutes * 60_000)).toBe(text);
});

it('reads starts of routines and refuses a damaged one', () => {
  const start = {
    id: 'a',
    routineId: 'r',
    startedAt: 1_800_000_000_000,
    durationMs: 3_600_000,
    suitcaseCount: 2,
    bag: 1,
    localDate: '2027-01-15',
  };
  expect(parseStarts([start, { ...start, bag: null }])).toHaveLength(2);
  expect(() => parseStarts([{ ...start, localDate: 'today' }])).toThrow();
});

it('rejects a status with a missing or negative value', () => {
  expect(() => parseLockStatus({ ...status, remainingMs: -1 })).toThrow();
  expect(() => parseLockStatus({ id: 'a', addedMinutes: 0 })).toThrow();
});

it.each([
  [0, '0:00'],
  [1, '0:01'],
  [60_000, '1:00'],
  [119_001, '2:00'],
  [2_700_000, '45:00'],
  [10_800_000, '180:00'],
  // Only a routine can be longer than the dial, up to 12 hours.
  [10_800_001, '3:00:01'],
  [30_600_000, '8:30:00'],
  [43_200_000, '12:00:00'],
])('shows %i ms as %s', (ms, text) => {
  expect(formatRemaining(ms)).toBe(text);
});
