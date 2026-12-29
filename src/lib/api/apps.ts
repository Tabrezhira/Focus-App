// The Suitcase and the apps on the phone.
import { requireNativeModule } from 'expo';
import { z } from 'zod';

import { parseApps, type InstalledApp } from './app-list';

interface AppsNative {
  listApps(): Promise<unknown>;
  getAppIcon(app: string): Promise<string>;
  getSuitcase(): unknown;
  saveSuitcase(apps: string[]): void;
  openApp(app: string): boolean;
  openPhone(): void;
}

const native = requireNativeModule<AppsNative>('FocusLock');

/** Lists the apps that can be packed, sorted by name. */
export async function listApps(): Promise<InstalledApp[]> {
  return parseApps(await native.listApps());
}

/** Reads an app's icon, ready to use as a picture address. */
export function getAppIcon(app: string): Promise<string> {
  return native.getAppIcon(app);
}

/** Reads the packed apps. Uninstalled ones are left out. */
export function getSuitcase(): string[] {
  return z.array(z.string()).parse(native.getSuitcase());
}

/** Saves the packed apps. Throws if there are more than 4, or during a lock. */
export function saveSuitcase(apps: string[]): void {
  native.saveSuitcase(apps);
}

/** Opens an app. False if it can't be opened. */
export function openApp(app: string): boolean {
  return native.openApp(app);
}

/** Opens the phone's keypad. */
export function openPhone(): void {
  native.openPhone();
}
