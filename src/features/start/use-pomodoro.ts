// The Pomodoro chosen on the Start page, and whether the page shows it.
import { useEffect, useState } from 'react';

import { getSettings } from '@/lib/api/settings';
import { setPart, type Pomodoro, type PomodoroPart } from '@/lib/rules/pomodoro';

/** Long enough that a moving slider doesn't save every line. */
const SAVE_AFTER_MS = 400;

/** Everything is remembered for the next time the app opens. */
export function usePomodoro() {
  const [isOn, setIsOn] = useState(() => getSettings().isPomodoro());
  const [pomodoro, setPomodoro] = useState(() => getSettings().pomodoro());
  const [part, setChosenPart] = useState<PomodoroPart>('focus');

  useEffect(() => {
    const timer = setTimeout(() => getSettings().savePomodoro(pomodoro), SAVE_AFTER_MS);
    return () => clearTimeout(timer);
  }, [pomodoro]);

  function turn(on: boolean) {
    getSettings().saveIsPomodoro(on);
    setIsOn(on);
  }

  /** Changes the chosen part. Returns its new length. */
  function change(wanted: number): number {
    const next: Pomodoro = setPart(pomodoro, part, wanted);
    setPomodoro((before) => setPart(before, part, wanted));
    return next[part];
  }

  return {
    isOn,
    turn,
    pomodoro,
    part,
    choosePart: setChosenPart,
    change,
    chooseCycles: (cycles: number) => setPomodoro((before) => ({ ...before, cycles })),
    /** Saves at once, for a start right after a change. */
    saveNow: () => getSettings().savePomodoro(pomodoro),
  };
}
