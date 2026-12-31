// The Lock page and the Done page: texts, lights and the +15 button.
import { expect, it } from 'vitest';

import { longerButton } from '@/lib/rules/longer';
import { shortDate } from '@/lib/rules/parachutes';
import { dotPlace, litDots, RING_DOTS } from '@/lib/rules/ring';
import { resultText, shareText } from '@/lib/rules/sessions';

it('tells how the session ended', () => {
  expect(resultText({ status: 'completed', focusedSeconds: 2700 })).toEqual({
    title: 'DONE',
    minutes: '45',
    detail: 'Your phone is unlocked.',
  });
  expect(resultText({ status: 'parachute', focusedSeconds: 1230 })).toEqual({
    title: 'ENDED',
    minutes: '20',
    detail: 'You used a parachute. Your phone is unlocked.',
  });
  expect(resultText({ status: 'interrupted', focusedSeconds: 600 })).toMatchObject({
    title: 'ENDED',
    detail: 'The lock was turned off in settings.',
  });
});

it('says so when less than a minute was focused', () => {
  expect(resultText({ status: 'parachute', focusedSeconds: 18 }).minutes).toBe('<1');
});

it('shares the time and the days in a row', () => {
  expect(shareText(2700, 3)).toBe('45 minutes focused. 3 days in a row.');
  expect(shareText(5400, 1)).toBe('1 hour 30 minutes focused. 1 day in a row.');
  expect(shareText(120, 0)).toBe('2 minutes focused.');
});

it('shows the refill date in words', () => {
  expect(shortDate('2027-01-01')).toBe('1 January');
  expect(shortDate('2027-12-01')).toBe('1 December');
});

it('puts the lights out one by one, the last at the very end', () => {
  expect(litDots(3_600_000, 3_600_000)).toBe(36);
  expect(litDots(1_800_000, 3_600_000)).toBe(18);
  expect(litDots(1, 3_600_000)).toBe(1);
  expect(litDots(0, 3_600_000)).toBe(0);
});

it('puts the lights around a square, clockwise from the top', () => {
  const places = Array.from({ length: RING_DOTS }, (_, i) => dotPlace(i, 90));
  expect(places[0]).toEqual({ x: 45, y: 0 });
  expect(places[9]).toEqual({ x: 90, y: 45 });
  expect(places[18]).toEqual({ x: 45, y: 90 });
  expect(places[27]).toEqual({ x: 0, y: 45 });
  expect(places.every(({ x, y }) => [0, 90].includes(x) || [0, 90].includes(y))).toBe(true);
  expect(new Set(places.map(({ x, y }) => `${x},${y}`)).size).toBe(RING_DOTS);
});

it('asks before it adds 15 minutes, and stops after 4 times', () => {
  expect(longerButton(15, false)).toEqual({
    used: 1,
    isOff: false,
    text: 'min',
    spoken: '15 more minutes, used 1 of 4 times',
  });
  expect(longerButton(15, true).text).toBe('Tap again');
  expect(longerButton(60, false)).toMatchObject({ used: 4, isOff: true });
});
