// The running session, and the ended one whose result is on the screen. Shared by all pages.
import { useEffect, useSyncExternalStore } from 'react';

import { getLockStatus } from '@/lib/api/lock';
import { getRoutines } from '@/lib/api/routines';
import type { EndedSession, Session, UsedBag } from '@/lib/api/session-store';
import { getSessions } from '@/lib/api/sessions';
import { getSettings } from '@/lib/api/settings';
import type { Pomodoro } from '@/lib/rules/pomodoro';
import { useWhenOpened } from '@/lib/use-when-opened';

interface SessionState {
  active: Session | null;
  ended: EndedSession | null;
}

let state: SessionState | undefined;
const listeners = new Set<() => void>();

function read(before?: SessionState): SessionState {
  const sessions = getSessions();
  const active = sessions.active();
  // Not taken here if a lock is running: it may end at this very moment, and its result would be lost.
  if (active) return { active, ended: null };
  // A result stays until it is closed, or until a new lock starts.
  return { active, ended: sessions.takeEnded() ?? before?.ended ?? null };
}

/** Reads the state when the app opens. The lock module gets the settings and routines first, so one that is due starts now. */
function readOnOpen(before?: SessionState): SessionState {
  getSettings().send();
  getRoutines().sendAll();
  return read(before);
}

const current = (): SessionState => (state ??= readOnOpen());

function change(next: SessionState): void {
  state = next;
  listeners.forEach((onChange) => onChange());
}

function listen(onChange: () => void) {
  listeners.add(onChange);
  return () => listeners.delete(onChange);
}

/** The running session and the result to show. */
export function useSessionState(): SessionState {
  return useSyncExternalStore(listen, current);
}

/** Notices when the lock module ends a lock, or a routine starts one. Used once, in the root layout. */
export function useWatchLock(): void {
  const activeId = useSessionState().active?.id;
  useWhenOpened(() => change(readOnOpen(state)));
  useEffect(() => {
    let seen = activeId ?? null;
    const timer = setInterval(() => {
      const { id } = getLockStatus();
      if (id === seen) return;
      change(read(state));
      seen = id;
    }, 500);
    return () => clearInterval(timer);
  }, [activeId]);
}

/** Starts a lock. Throws if the phone refuses. */
export function startSession(minutes: number, bag: UsedBag): void {
  getSessions().start(minutes, bag);
  change(read(state));
}

/** Starts a Pomodoro. Throws if the phone refuses. */
export function startPomodoro(pomodoro: Pomodoro, bag: UsedBag): void {
  getSessions().startPomodoro(pomodoro, bag);
  change(read(state));
}

/** Makes the lock 15 minutes longer. Throws if it can't be. */
export function extendSession(): void {
  getSessions().extend();
  change(read(state));
}

/** Ends the lock with a parachute. Throws if none is left. */
export function endWithParachute(): void {
  getSessions().useParachute();
  change(read(state));
}

/** Closes the result. */
export function closeResult(): void {
  change({ ...current(), ended: null });
}
