// Repeats a step for as long as a button is held.
const EVERY_MS = 90;

/** Follows one button. Start it when a hold begins, and stop it when the finger lifts. */
export function createRepeat(step: () => void) {
  let timer: ReturnType<typeof setInterval> | undefined;
  const stop = () => clearInterval(timer);
  return {
    start: () => {
      stop();
      timer = setInterval(step, EVERY_MS);
    },
    stop,
  };
}
