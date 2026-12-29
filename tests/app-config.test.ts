// The two versions of the app: what only the test version may have.
import { afterEach, expect, it, vi } from 'vitest';

async function load(variant: string) {
  vi.stubEnv('APP_VARIANT', variant);
  vi.resetModules();
  return (await import('../app.config')).default;
}

afterEach(() => void vi.unstubAllEnvs());

it('takes internet and the test buttons out of the daily version', async () => {
  const config = await load('daily');
  expect(config.android?.package).toBe('app.focus.personal');
  expect(config.android?.blockedPermissions).toContain('android.permission.INTERNET');
  expect(config.extra?.isTestVersion).toBe(false);
});

it('keeps the test version apart from the daily one', async () => {
  const config = await load('test');
  expect(config.android?.package).toBe('app.focus.personal.test');
  expect(config.extra?.isTestVersion).toBe(true);
});

it.each(['daily', 'test'])(
  'keeps history out of cloud backups in the %s version',
  async (variant) => {
    expect((await load(variant)).android?.allowBackup).toBe(false);
  },
);
