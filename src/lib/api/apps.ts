// The 3 bags and the apps on the phone.
import { requireNativeModule } from 'expo';

import { parseBags, type Bags } from '../rules/bags';
import { parseApps, type InstalledApp } from './app-list';

interface AppsNative {
  listApps(): Promise<unknown>;
  getAppIcon(app: string): Promise<string>;
  getBags(): unknown;
  saveBag(bag: number, apps: string[]): void;
  chooseBag(bag: number): void;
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

/** Reads all bags and which one is chosen. Uninstalled apps are left out. */
export function getBags(): Bags {
  return parseBags(native.getBags());
}

/** Saves the apps in a bag. Throws if there are more than 6, or during a lock. */
export function saveBag(bag: number, apps: string[]): void {
  native.saveBag(bag, apps);
}

/** Chooses the bag that the next lock uses. Throws during a lock. */
export function chooseBag(bag: number): void {
  native.chooseBag(bag);
}

/** Opens an app. False if it can't be opened. */
export function openApp(app: string): boolean {
  return native.openApp(app);
}

/** Opens the phone's keypad. */
export function openPhone(): void {
  native.openPhone();
}
