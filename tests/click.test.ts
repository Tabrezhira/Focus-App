// The sound setting stops both clicks and vibration.
import { beforeEach, expect, it, vi } from 'vitest';

import { click } from '@/features/start/click';

const phone = vi.hoisted(() => ({ soundOn: true, play: vi.fn(), vibrate: vi.fn() }));

vi.mock('react-native', () => ({ Vibration: { vibrate: phone.vibrate } }));
vi.mock('expo-audio', () => ({
  setAudioModeAsync: () => Promise.resolve(),
  createAudioPlayer: () => ({ play: phone.play, seekTo: () => Promise.resolve() }),
}));
vi.mock('@/lib/api/settings', () => ({ getSettings: () => ({ soundOn: () => phone.soundOn }) }));

beforeEach(() => void vi.clearAllMocks());

it('clicks and vibrates while sound is on', () => {
  phone.soundOn = true;
  click(false);
  expect(phone.play).toHaveBeenCalledTimes(1);
  expect(phone.vibrate).toHaveBeenCalledTimes(1);
});

it('leaves out clicks that come too fast, but never a strong one', () => {
  phone.soundOn = true;
  vi.useFakeTimers({ now: Date.now() + 1000 });
  click(false);
  click(false);
  click(true);
  vi.advanceTimersByTime(50);
  click(false);
  vi.useRealTimers();
  expect(phone.vibrate).toHaveBeenCalledTimes(3);
});

it('does neither when sound is off', () => {
  phone.soundOn = false;
  click(true);
  expect(phone.play).not.toHaveBeenCalled();
  expect(phone.vibrate).not.toHaveBeenCalled();
});
