import { expect, it } from 'vitest';

import { parseApps } from '@/lib/api/app-list';

it('sorts apps by name, without caring about capitals', () => {
  const apps = [
    { id: 'c', name: 'YouTube' },
    { id: 'a', name: 'chess' },
    { id: 'b', name: 'Maps' },
  ];
  expect(parseApps(apps).map((app) => app.name)).toEqual(['chess', 'Maps', 'YouTube']);
});

it('refuses an app without a name', () => {
  expect(() => parseApps([{ id: 'a' }])).toThrow();
});
