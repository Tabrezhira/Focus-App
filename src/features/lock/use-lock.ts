// What the lock is doing now, read from the lock module 4 times a second.
import { useEffect, useState } from 'react';

import { getLockStatus } from '@/lib/api/lock';
import { useWhenOpened } from '@/lib/use-when-opened';

/** An end moves a few milliseconds with each reading. Only a bigger difference is a new end. */
const SAME_END_MS = 2000;

interface Countdown {
  /** Rounded up to whole seconds. The lock module keeps the real time. */
  remainingMs: number;
  endsAt: number;
}

interface LockNow {
  /** The whole lock. */
  all: Countdown;
  /** The part that is going on. The same as the whole lock, unless it is a Pomodoro. */
  part: Countdown & { isBreak: boolean; cycle: number };
}

/** From the time left and not from the database, so it follows a changed clock like the notification does. */
function countdown(remainingMs: number, before?: Countdown): Countdown {
  const endsAt = Date.now() + remainingMs;
  return {
    remainingMs: Math.ceil(remainingMs / 1000) * 1000,
    endsAt: before && Math.abs(endsAt - before.endsAt) < SAME_END_MS ? before.endsAt : endsAt,
  };
}

function readLock(before?: LockNow): LockNow {
  const { remainingMs, part } = getLockStatus();
  // Without a lock it has just ended, and the page is about to close.
  const { isBreak, cycle } = part ?? before?.part ?? { isBreak: false, cycle: 1 };
  return {
    all: countdown(remainingMs, before?.all),
    part: { ...countdown(part?.remainingMs ?? 0, before?.part), isBreak, cycle },
  };
}

/** The time left and when it ends, for the part and for the whole lock. */
export function useLock(): LockNow {
  const [lock, setLock] = useState(() => readLock());
  useWhenOpened(() => setLock(readLock));
  useEffect(() => {
    const timer = setInterval(() => setLock(readLock), 250);
    return () => clearInterval(timer);
  }, []);
  return lock;
}
