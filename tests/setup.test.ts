// Which page the app opens on.
import { describe, expect, it } from 'vitest';

import { allOn, homePage } from '@/lib/rules/setup';

const on = {
  usageAccess: true,
  displayOverApps: true,
  notifications: true,
  unrestrictedBattery: true,
};

describe('allow access', () => {
  it('is done only when all 4 steps are on', () => {
    expect(allOn(on)).toBe(true);
  });

  it.each(['usageAccess', 'displayOverApps', 'notifications', 'unrestrictedBattery'])(
    'is not done when %s is off',
    (name) => {
      const permissions = { ...on, [name]: false };
      expect(allOn(permissions)).toBe(false);
    },
  );
});

describe('home page', () => {
  const calm = { isLocked: false, hasResult: false, isAsking: false };

  it('is the dial when nothing else is going on', () => {
    expect(homePage(calm)).toBe('dial');
  });

  it('is always the Lock screen during a lock', () => {
    expect(homePage({ isLocked: true, hasResult: true, isAsking: true })).toBe('lock');
  });

  it('shows how a session ended before anything else', () => {
    expect(homePage({ ...calm, hasResult: true, isAsking: true })).toBe('result');
  });

  it('asks for access before the dial', () => {
    expect(homePage({ ...calm, isAsking: true })).toBe('allow-access');
  });
});
