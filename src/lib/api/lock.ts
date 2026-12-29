// The only way the app reaches the native lock module.
import { requireNativeModule } from 'expo';
import { z } from 'zod';

import { parseEndings, parseLockStatus, type Ending, type LockStatus } from './lock-status';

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

interface FocusLockNative {
  getPermissions(): unknown;
  openPermissionSettings(name: LockPermission): void;
  startLock(id: string, minutes: number, allowed: string[]): void;
  resumeLock(): void;
  getStatus(): unknown;
  endWithParachute(id: string): boolean;
  getEndings(): unknown;
  clearEnding(id: string): void;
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

/** Starts a lock. Throws if one is already running. */
export function startLock(id: string, minutes: number, allowed: string[]): void {
  native.startLock(id, minutes, allowed);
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

/** Reads how locks ended that the app has not saved yet. */
export function getEndings(): Ending[] {
  return parseEndings(native.getEndings());
}

/** Forgets an ending once it is saved. */
export function clearEnding(id: string): void {
  native.clearEnding(id);
}

/** Ends a lock early. Only works in the test version. */
export function endTestLock(): void {
  native.endTestLock();
}
