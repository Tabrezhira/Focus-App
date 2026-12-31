// The only way the app reaches the native lock module.
import { requireNativeModule } from 'expo';
import { z } from 'zod';

import type { Pomodoro } from '../rules/pomodoro';
import {
  parseEndings,
  parseLockStatus,
  parseStarts,
  type Ending,
  type LockStatus,
  type RoutineStart,
} from './lock-status';

const permissionsSchema = z.object({
  usageAccess: z.boolean(),
  displayOverApps: z.boolean(),
  notifications: z.boolean(),
  unrestrictedBattery: z.boolean(),
});

/** Which phone settings are on. */
export type LockPermissions = z.infer<typeof permissionsSchema>;

/** Name of one phone setting. */
export type LockPermission = keyof LockPermissions;

/** A routine that is switched on, as the lock module needs it. */
export interface RoutineToRun {
  id: string;
  name: string;
  /** Weekdays it starts, 1 is Monday. */
  days: number[];
  /** Local time, for example 09:00. */
  start: string;
  end: string;
  /** When it was last saved or switched on, in milliseconds. It never starts a turn that began before this. */
  since: number;
}

interface FocusLockNative {
  getPermissions(): unknown;
  openPermissionSettings(name: LockPermission): void;
  startLock(id: string, minutes: number): void;
  startPomodoro(id: string, focus: number, rest: number, cycles: number): void;
  resumeLock(): void;
  getStatus(): unknown;
  endWithParachute(id: string): boolean;
  extendLock(id: string): boolean;
  getEndings(): unknown;
  clearEnding(id: string): void;
  getStarts(): unknown;
  clearStart(id: string): void;
  setRoutines(routines: RoutineToRun[]): void;
  setFloatingTimer(on: boolean): void;
  setMessageSound(on: boolean): void;
  pickTime(title: string, time: string): Promise<string | null>;
  closeTimeWindow(): Promise<void>;
  endTestLock(): void;
}

const native = requireNativeModule<FocusLockNative>('FocusLock');

/** Reads which phone settings are on. */
export function getPermissions(): LockPermissions {
  return permissionsSchema.parse(native.getPermissions());
}

/** Opens the phone setting where the user can turn a permission on. */
export function openPermissionSettings(name: LockPermission): void {
  native.openPermissionSettings(name);
}

/** Starts a lock with the packed apps. Throws if one is already running. */
export function startLock(id: string, minutes: number): void {
  native.startLock(id, minutes);
}

/** Starts a Pomodoro with the packed apps. Throws if a lock is already running. */
export function startPomodoro(id: string, { focus, rest, cycles }: Pomodoro): void {
  native.startPomodoro(id, focus, rest, cycles);
}

/** Continues or ends a lock whose service has stopped. */
export function resumeLock(): void {
  native.resumeLock();
}

/** Reads the lock's current state. */
export function getLockStatus(): LockStatus {
  return parseLockStatus(native.getStatus());
}

/** Ends the lock with a parachute. False if it had already ended by itself. */
export function endWithParachute(id: string): boolean {
  return native.endWithParachute(id);
}

/** Makes the lock 15 minutes longer. False if it had already ended by itself. */
export function extendLock(id: string): boolean {
  return native.extendLock(id);
}

/** Reads how locks ended that the app has not saved yet. */
export function getEndings(): Ending[] {
  return parseEndings(native.getEndings());
}

/** Forgets an ending once it is saved. */
export function clearEnding(id: string): void {
  native.clearEnding(id);
}

/** Reads the locks that routines started and the app has not saved yet. */
export function getStarts(): RoutineStart[] {
  return parseStarts(native.getStarts());
}

/** Forgets a start once it is saved. */
export function clearStart(id: string): void {
  native.clearStart(id);
}

/** Replaces the routines that start by themselves. May start one that is due. */
export function setRoutines(routines: RoutineToRun[]): void {
  native.setRoutines(routines);
}

/** Switches the countdown on top of other apps on or off. */
export function setFloatingTimer(on: boolean): void {
  native.setFloatingTimer(on);
}

/** Lets messages about breaks make a sound, or keeps them silent. */
export function setMessageSound(on: boolean): void {
  native.setMessageSound(on);
}

/** Lets the owner choose a time in Android's clock window. Null if it was closed without choosing. */
export function pickTime(title: string, time: string): Promise<string | null> {
  return native.pickTime(title, time);
}

/** Closes the clock window, if it is open. */
export function closeTimeWindow(): void {
  void native.closeTimeWindow();
}

/** Ends a lock early. Only works in the test version. */
export function endTestLock(): void {
  native.endTestLock();
}
