// The click and light vibration of the dial.
import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';
import { Vibration } from 'react-native';

import { getSettings } from '@/lib/api/settings';
import majorTick from '../../../assets/sounds/tick-major.wav';
import tick from '../../../assets/sounds/tick.wav';

let players: { minor: AudioPlayer[]; major: AudioPlayer[] } | undefined;
let turn = 0;

/** Loads the sounds, so the first click isn't late. */
export function prepareDialFeedback(): void {
  if (players) return;
  // Music from other apps keeps playing.
  setAudioModeAsync({ interruptionMode: 'mixWithOthers' }).catch(() => undefined);
  // Three of each, so clicks can overlap when the dial turns fast.
  const three = (source: number) => Array.from({ length: 3 }, () => createAudioPlayer(source));
  players = { minor: three(tick), major: three(majorTick) };
}

/** One step of the dial. Does nothing if sound is off in Settings. */
export function clickDial(isMajor: boolean): void {
  if (!getSettings().soundOn()) return;
  // In milliseconds, because simple phone motors ignore Android's ready-made tick effects.
  Vibration.vibrate(isMajor ? 35 : 20);
  prepareDialFeedback();
  const player = players?.[isMajor ? 'major' : 'minor'][turn++ % 3];
  if (!player) return;
  player.seekTo(0).catch(() => undefined);
  player.play();
}
