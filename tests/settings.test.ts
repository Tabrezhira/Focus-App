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
