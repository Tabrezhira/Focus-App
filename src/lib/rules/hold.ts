// The hold that uses a parachute. Letting go early does nothing.

/** How long the button must be held. */
export const HOLD_MS = 1500;

/**
 * Follows one button. Each press starts from zero, and the action runs when the finger lifts after a full hold.
 * It doesn't run earlier, because a button that disappears under a finger makes the app miss the next tap.
 */
export function createHold({ onFull, onDone }: { onFull: () => void; onDone: () => void }) {
  let timer: ReturnType<typeof setTimeout> | undefined;
  let isFull = false;
  const cancel = () => {
    clearTimeout(timer);
    isFull = false;
  };
  return {
    press: () => {
      cancel();
      timer = setTimeout(() => {
        isFull = true;
        onFull();
      }, HOLD_MS);
    },
    letGo: () => {
      const wasFull = isFull;
      cancel();
      if (wasFull) onDone();
    },
    cancel,
  };
}
