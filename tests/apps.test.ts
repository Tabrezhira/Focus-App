// The list of apps and the Suitcase.
import { expect, it } from 'vitest';

import { packedApps, parseApps, searchApps } from '@/lib/api/app-list';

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

const apps = [
  { id: 'a', name: 'Chess' },
  { id: 'b', name: 'Google Maps' },
  { id: 'c', name: 'Spotify' },
];

it('finds apps by any part of the name, without caring about capitals or spaces around it', () => {
  expect(searchApps(apps, ' maps ').map((app) => app.id)).toEqual(['b']);
  expect(searchApps(apps, '')).toHaveLength(3);
  expect(searchApps(apps, 'zzz')).toEqual([]);
});

it('shows packed apps in the order they were packed and leaves out uninstalled ones', () => {
  expect(packedApps(apps, ['c', 'gone', 'a']).map((app) => app.name)).toEqual(['Spotify', 'Chess']);
});
