// Settings stay after the app is closed.
import { expect, it, vi } from 'vitest';

import { createSettings } from '@/lib/api/settings-store';

import { testDb } from './helpers/test-db';

const lock = { setFloatingTimer: vi.fn(), setMessageSound: vi.fn() };

it('follows the phone until a theme is chosen', () => {
  expect(createSettings(testDb(), lock).theme()).toBe('system');
});

it.each(['light', 'dark', 'system'] as const)(
  'keeps the %s theme after the app is closed',
  (theme) => {
    const db = testDb();
    createSettings(db, lock).saveTheme(theme);
    expect(createSettings(db, lock).theme()).toBe(theme);
  },
);

it('keeps the sound choice after the app is closed', () => {
  const db = testDb();
  expect(createSettings(db, lock).soundOn()).toBe(true);
  createSettings(db, lock).saveSoundOn(false);
  expect(createSettings(db, lock).soundOn()).toBe(false);
});

it('starts the dial at 45 minutes', () => {
  expect(createSettings(testDb(), lock).lastMinutes()).toBe(45);
});

it('shows the floating timer from the start, and keeps the choice after the app is closed', () => {
  const db = testDb();
  expect(createSettings(db, lock).floatingTimerOn()).toBe(true);
  createSettings(db, lock).saveFloatingTimerOn(false);
  expect(createSettings(db, lock).floatingTimerOn()).toBe(false);
});

it('tells the lock module about the floating timer after a change and when the app opens', () => {
  const module = { setFloatingTimer: vi.fn(), setMessageSound: vi.fn() };
  const settings = createSettings(testDb(), module);
  settings.saveFloatingTimerOn(false);
  expect(module.setFloatingTimer).toHaveBeenLastCalledWith(false);
  settings.send();
  expect(module.setFloatingTimer).toHaveBeenCalledTimes(2);
  expect(module.setFloatingTimer).toHaveBeenLastCalledWith(false);
});

it('tells the lock module if messages may make a sound', () => {
  const module = { setFloatingTimer: vi.fn(), setMessageSound: vi.fn() };
  const settings = createSettings(testDb(), module);
  settings.saveSoundOn(false);
  expect(module.setMessageSound).toHaveBeenLastCalledWith(false);
  settings.send();
  expect(module.setMessageSound).toHaveBeenCalledTimes(2);
});

it('opens the Start page the way it was used last', () => {
  const db = testDb();
  expect(createSettings(db, lock).isPomodoro()).toBe(false);
  expect(createSettings(db, lock).pomodoro()).toEqual({ focus: 25, rest: 5, cycles: 2 });
  createSettings(db, lock).saveIsPomodoro(true);
  createSettings(db, lock).savePomodoro({ focus: 50, rest: 10, cycles: 4 });
  expect(createSettings(db, lock).isPomodoro()).toBe(true);
  expect(createSettings(db, lock).pomodoro()).toEqual({ focus: 50, rest: 10, cycles: 4 });
});
