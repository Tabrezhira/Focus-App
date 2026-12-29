// Settings stay after the app is closed.
import { expect, it } from 'vitest';

import { createSettings } from '@/lib/api/settings-store';

import { testDb } from './helpers/test-db';

it('follows the phone until a theme is chosen', () => {
  expect(createSettings(testDb()).theme()).toBe('system');
});

it.each(['light', 'dark', 'system'] as const)(
  'keeps the %s theme after the app is closed',
  (theme) => {
    const db = testDb();
    createSettings(db).saveTheme(theme);
    expect(createSettings(db).theme()).toBe(theme);
  },
);

it('keeps the sound choice after the app is closed', () => {
  const db = testDb();
  expect(createSettings(db).soundOn()).toBe(true);
  createSettings(db).saveSoundOn(false);
  expect(createSettings(db).soundOn()).toBe(false);
});

it('starts the dial at 45 minutes', () => {
  expect(createSettings(testDb()).lastMinutes()).toBe(45);
});
