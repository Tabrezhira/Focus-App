// The Lock screen and result: hold, parachute button, texts and lights.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { createHold, HOLD_MS } from '@/lib/rules/hold';
import { parachuteButton, shortDate } from '@/lib/rules/parachutes';
import { litDots } from '@/lib/rules/ring';
import { resultText } from '@/lib/rules/sessions';

const ended = { plannedMinutes: 45, focusedSeconds: 2700 };

it('tells how the session ended', () => {
  expect(resultText({ ...ended, status: 'completed' })).toEqual({
    title: 'Session complete',
    time: '45 min',
    detail: 'Your phone is unlocked.',
  });
  expect(resultText({ ...ended, status: 'parachute', focusedSeconds: 1230 })).toEqual({
    title: 'Ended early',
    time: '20 min',
    detail: 'You used a parachute. Your phone is unlocked.',
  });
  expect(resultText({ ...ended, status: 'interrupted', focusedSeconds: 600 })).toEqual({
    title: 'Session interrupted',
    time: '10 min',
    detail: 'The lock was turned off in settings.',
  });
});

it('says so when less than a minute was focused', () => {
  expect(resultText({ ...ended, status: 'parachute', focusedSeconds: 18 }).time).toBe(
    'Under 1 min',
  );
});

beforeEach(() => void vi.useFakeTimers());
afterEach(() => void vi.useRealTimers());

describe('hold', () => {
  const full = vi.fn();
  const done = vi.fn();
  beforeEach(() => void vi.clearAllMocks());

  it('does nothing when let go before 1.5 seconds', () => {
    const hold = createHold({ onFull: full, onDone: done });
    for (let i = 0; i < 5; i++) {
      hold.press();
      vi.advanceTimersByTime(HOLD_MS - 1);
      hold.letGo();
    }
    vi.advanceTimersByTime(10_000);
    expect(HOLD_MS).toBe(1500);
    expect(full).not.toHaveBeenCalled();
    expect(done).not.toHaveBeenCalled();
  });

  it('is done once, when let go after a full hold', () => {
    const hold = createHold({ onFull: full, onDone: done });
    hold.press();
    vi.advanceTimersByTime(HOLD_MS);
    expect(full).toHaveBeenCalledTimes(1);
    expect(done).not.toHaveBeenCalled();
    hold.letGo();
    hold.letGo();
    expect(done).toHaveBeenCalledTimes(1);
  });

  it('does nothing when the button goes away', () => {
    const hold = createHold({ onFull: full, onDone: done });
    hold.press();
    hold.cancel();
    vi.advanceTimersByTime(HOLD_MS);
    hold.letGo();
    expect(done).not.toHaveBeenCalled();
  });
});

it('shows the refill date in words', () => {
  expect(shortDate('2027-01-01')).toBe('1 January');
  expect(shortDate('2027-12-01')).toBe('1 December');
});

it('puts the lights out one by one, the last at the very end', () => {
  expect(litDots(3_600_000, 3_600_000)).toBe(36);
  expect(litDots(1_800_000, 3_600_000)).toBe(18);
  expect(litDots(1, 3_600_000)).toBe(1);
  expect(litDots(0, 3_600_000)).toBe(0);
});

it('switches the parachute button off when none is left, and shows the next refill', () => {
  expect(parachuteButton({ held: 1, nextRefill: '2027-02-01' })).toEqual({
    isOff: false,
    label: 'Use parachute (1 left)',
    note: 'There is no cancel button.',
  });
  expect(parachuteButton({ held: 0, nextRefill: '2027-02-01' })).toEqual({
    isOff: true,
    label: 'No parachute left',
    note: 'Next refill: 1 February',
  });
});
