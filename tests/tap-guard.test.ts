// Taps right after a page appears are ignored, so a double tap can't hit a button on the next page.
import { expect, it } from 'vitest';

import { createTapGuard } from '@/lib/rules/tap-guard';

it('ignores the second tap of a double tap, and accepts a normal one', () => {
  let now = 1000;
  const guard = createTapGuard(() => now);
  guard.pageShown();
  now += 250;
  expect(guard.accepts()).toBe(false);
  now += 250;
  expect(guard.accepts()).toBe(true);
  // The page is shown again, for example after the Suitcase.
  guard.pageShown();
  expect(guard.accepts()).toBe(false);
});

it('accepts taps if the clock was set back', () => {
  let now = 100_000;
  const guard = createTapGuard(() => now);
  guard.pageShown();
  now = 5;
  expect(guard.accepts()).toBe(true);
});
