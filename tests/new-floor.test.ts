// A new floor drops into place once, the first time the Tower opens after it was earned.
import { expect, it } from 'vitest';

import { forgetNewFloor, isNewFloor, rememberNewFloor } from '@/features/tower/new-floor';

it('knows the new floor until it was shown', () => {
  expect(isNewFloor('2027-01-06')).toBe(false);
  rememberNewFloor('2027-01-06');
  expect(isNewFloor('2027-01-05')).toBe(false);
  expect(isNewFloor('2027-01-06')).toBe(true);
  forgetNewFloor();
  expect(isNewFloor('2027-01-06')).toBe(false);
});
