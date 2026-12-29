// Rules for the 4 phone settings the lock needs.

/** True when every step is on. The dial opens only then. */
export function allOn(permissions: Record<string, boolean>): boolean {
  return Object.values(permissions).every(Boolean);
}

/** The page the app opens on. */
export function firstPage(permissions: Record<string, boolean>): '/focus' | '/allow-access' {
  return allOn(permissions) ? '/focus' : '/allow-access';
}

/** The page after Allow access. An empty Suitcase means this is probably the first time. */
export function pageAfterSetup(packedApps: number): '/focus' | '/suitcase' {
  return packedApps === 0 ? '/suitcase' : '/focus';
}
