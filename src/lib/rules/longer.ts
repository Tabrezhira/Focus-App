// Rules for the +15 button on the Lock page. Added time can't be taken back, so it needs two taps.
import { MAX_ADDED, MINUTES_TO_ADD } from './sessions';

/** How long the button waits for the second tap. */
export const SECOND_TAP_MS = 3000;

/** The same with a screen reader, which first has to read the question. */
export const SLOW_SECOND_TAP_MS = 10_000;

/** Squares on the button. */
export const TIMES = MAX_ADDED / MINUTES_TO_ADD;

/** What the button shows and what a screen reader says. */
export function longerButton(addedMinutes: number, isAsking: boolean) {
  const used = addedMinutes / MINUTES_TO_ADD;
  const isOff = addedMinutes >= MAX_ADDED;
  if (isOff) return { used, isOff, text: 'No more', spoken: '15 more minutes, used 4 times' };
  return {
    used,
    isOff,
    text: isAsking ? 'Tap again' : 'min',
    spoken: isAsking
      ? 'Tap again for 15 more minutes'
      : `15 more minutes, used ${used} of ${TIMES} times`,
  };
}
