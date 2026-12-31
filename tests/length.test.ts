// Choosing a length: limits, cards, slider, texts and the held arrows.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
  cardFor,
  clockText,
  customLength,
  opensText,
  setMinutes,
  shortText,
  spokenLength,
  unlockTime,
} from '@/lib/rules/length';
import { createRepeat } from '@/lib/rules/repeat';

it.each([
  [0, 1],
  [-15, 1],
  [47.4, 47],
  [181, 181],
  [721, 720],
])('turns %d into %d minutes', (wanted, minutes) => {
  expect(setMinutes(wanted)).toBe(minutes);
});

it('shows the length as hours and minutes', () => {
  expect([1, 45, 180, 450, 720].map(clockText)).toEqual([
    '00:01',
    '00:45',
    '03:00',
    '07:30',
    '12:00',
  ]);
  expect([50, 450].map(shortText)).toEqual(['0:50', '7:30']);
});

it('fills the card that matches, or else Custom', () => {
  expect([15, 45, 180, 50, 720].map(cardFor)).toEqual([15, 45, 180, 'custom', 'custom']);
});

it('makes a custom length from hours and minutes, up to 12 hours', () => {
  expect(customLength(7, 30)).toBe(450);
  expect(customLength(12, 30)).toBe(720);
  expect(customLength(0, 0)).toBeNull();
});

it('says a length in words', () => {
  expect([1, 45, 60, 61, 450].map(spokenLength)).toEqual([
    '1 minute',
    '45 minutes',
    '1 hour',
    '1 hour 1 minute',
    '7 hours 30 minutes',
  ]);
});

it('says when the phone opens again', () => {
  const at = (hour: number, minute = 0) => new Date(2027, 0, 5, hour, minute);
  expect(unlockTime(at(18, 1), 45)).toBe('18:46');
  expect(opensText(at(18, 1), 45)).toBe('Opens at 18:46');
  expect(opensText(at(22), 180)).toBe('Opens at 01:00 tomorrow');
  expect(opensText(at(23), 60)).toBe('Opens at 00:00 tomorrow');
});

describe('a held arrow', () => {
  beforeEach(() => void vi.useFakeTimers());
  afterEach(() => void vi.useRealTimers());

  it('keeps going until it is let go', () => {
    const step = vi.fn();
    const repeat = createRepeat(step);
    repeat.start();
    vi.advanceTimersByTime(1000);
    const count = step.mock.calls.length;
    expect(count).toBeGreaterThanOrEqual(10);
    repeat.stop();
    vi.advanceTimersByTime(1000);
    expect(step).toHaveBeenCalledTimes(count);
  });
});
