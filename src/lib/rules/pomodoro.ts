// The rules of a Pomodoro: its limits, times and texts. PomodoroRules.kt runs it, with the same examples in its tests.
import { spokenLength, unlockTime } from './length';
import type { Span } from './stats';

/** Focus and break in minutes, and how many times. The last cycle has no break. */
export interface Pomodoro {
  focus: number;
  rest: number;
  cycles: number;
}

/** What the slider can change. */
export type PomodoroPart = 'focus' | 'rest';

/** What it is before anything was chosen. */
export const FIRST_POMODORO: Pomodoro = { focus: 25, rest: 5, cycles: 2 };

/** The choices for the number of cycles. */
export const CYCLES = [2, 4, 6, 8] as const;

/** Shortest and longest parts, in minutes. */
export const LIMITS = { focus: { min: 5, max: 60 }, rest: { min: 1, max: 30 } } as const;

/** Changes one part to the nearest length that is allowed. */
export function setPart(pomodoro: Pomodoro, part: PomodoroPart, wanted: number): Pomodoro {
  const { min, max } = LIMITS[part];
  return { ...pomodoro, [part]: Math.min(max, Math.max(min, Math.round(wanted))) };
}

/** True if a Pomodoro can have these times. */
export function isAllowed(pomodoro: Pomodoro): boolean {
  const { focus, rest, cycles } = pomodoro;
  return (
    setPart(pomodoro, 'focus', focus).focus === focus &&
    setPart(pomodoro, 'rest', rest).rest === rest &&
    CYCLES.some((n) => n === cycles)
  );
}

/** From the start to the end of the last focus. */
export function totalMinutes({ focus, rest, cycles }: Pomodoro): number {
  return cycles * (focus + rest) - rest;
}

/** The focus time of all cycles. */
export function focusMinutes({ focus, cycles }: Pomodoro): number {
  return cycles * focus;
}

/** One dot for each part in order, true is focus. */
export function dotsOf({ cycles }: Pomodoro): boolean[] {
  return Array.from({ length: cycles * 2 - 1 }, (_, i) => i % 2 === 0);
}

/** When the phone opens for the first time and when all is over, if it started now. */
export function planText(now: Date, pomodoro: Pomodoro): string {
  const { focus, rest, cycles } = pomodoro;
  const from = unlockTime(now, focus);
  const to = unlockTime(now, focus + rest);
  const total = totalMinutes(pomodoro);
  const isToday = new Date(now.getTime() + total * 60_000).getDate() === now.getDate();
  const first = cycles === 2 ? `Open from ${from} to ${to}` : `First break ${from} to ${to}`;
  return `${first} · Done at ${unlockTime(now, total)}${isToday ? '' : ' tomorrow'}`;
}

/** All of it in words, for a screen reader. */
export function spokenPomodoro({ focus, rest, cycles }: Pomodoro): string {
  return `${cycles} times ${spokenLength(focus)} of focus, with breaks of ${spokenLength(rest)}`;
}

/** What the Lock page says about the part that is going on. */
export function partText(
  part: { isBreak: boolean; cycle: number },
  cycles: number,
): { title: string; text: string } {
  return part.isBreak
    ? { title: 'Break', text: `Next: focus ${part.cycle + 1} of ${cycles}` }
    : { title: 'Focus', text: `${part.cycle} of ${cycles}` };
}

/** When the focus time of a session really happened. A normal lock is one span. */
export function focusSpans(startedAt: Date, seconds: number, pomodoro: Pomodoro | null): Span[] {
  if (!pomodoro) return [{ startedAt, seconds }];
  const focus = pomodoro.focus * 60;
  const cycle = (pomodoro.focus + pomodoro.rest) * 60_000;
  return Array.from({ length: Math.ceil(seconds / focus) }, (_, i) => ({
    startedAt: new Date(startedAt.getTime() + i * cycle),
    seconds: Math.min(focus, seconds - i * focus),
  }));
}
