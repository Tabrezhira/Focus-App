// The only way screens reach the native lock module.
import { requireNativeModule } from 'expo';
import { z } from 'zod';

import { parseLockStatus, type LockStatus } from './lock-status';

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
  startLock(minutes: number, allowed: string[]): void;
  getStatus(): unknown;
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
export function startLock(minutes: number, allowed: string[]): void {
  native.startLock(minutes, allowed);
}

/** Reads the lock's current state. */
export function getLockStatus(): LockStatus {
  return parseLockStatus(native.getStatus());
}

/** Ends a lock early. Only works in the test version. */
export function endTestLock(): void {
  native.endTestLock();
}
