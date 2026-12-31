// The click and light vibration while a length is chosen.
import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';
import { Vibration } from 'react-native';

import { getSettings } from '@/lib/api/settings';
import majorTick from '../../../assets/sounds/tick-major.wav';
import tick from '../../../assets/sounds/tick.wav';

let players: { minor: AudioPlayer[]; major: AudioPlayer[] } | undefined;
let turn = 0;
let lastAt = 0;

/** Closer together than this, single clicks would become one long buzz. */
const GAP_MS = 40;

/** Loads the sounds, so the first click isn't late. */
export function prepareClick(): void {
  if (players) return;
  // Music from other apps keeps playing.
  setAudioModeAsync({ interruptionMode: 'mixWithOthers' }).catch(() => undefined);
  // Three of each, so clicks can overlap when the ruler moves fast.
  const three = (source: number) => Array.from({ length: 3 }, () => createAudioPlayer(source));
  players = { minor: three(tick), major: three(majorTick) };
}

/** One step. Does nothing if sound is off in Settings. */
export function click(isMajor: boolean): void {
  const now = Date.now();
  if (!isMajor && now >= lastAt && now - lastAt < GAP_MS) return;
  if (!getSettings().soundOn()) return;
  lastAt = now;
  // In milliseconds, because simple phone motors ignore Android's ready-made tick effects.
  Vibration.vibrate(isMajor ? 35 : 20);
  prepareClick();
  const player = players?.[isMajor ? 'major' : 'minor'][turn++ % 3];
  if (!player) return;
  player.seekTo(0).catch(() => undefined);
  player.play();
}
