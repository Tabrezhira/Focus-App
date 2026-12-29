import { describe, expect, it } from 'vitest';

import { allOn, firstPage, pageAfterSetup } from '@/lib/rules/setup';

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
    'opens again when %s is off',
    (name) => {
      const permissions = { ...on, [name]: false };
      expect(allOn(permissions)).toBe(false);
      expect(firstPage(permissions)).toBe('/allow-access');
    },
  );

  it('opens on the dial once everything is on, even with an empty Suitcase', () => {
    expect(firstPage(on)).toBe('/focus');
  });

  it('continues to the Suitcase the first time, and to the dial once apps are packed', () => {
    expect(pageAfterSetup(0)).toBe('/suitcase');
    expect(pageAfterSetup(1)).toBe('/focus');
  });
});
