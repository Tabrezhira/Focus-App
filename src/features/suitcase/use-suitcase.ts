// The packed apps and the apps to choose from.
import { useEffect, useState } from 'react';

import type { InstalledApp } from '@/lib/api/app-list';
import { getSuitcase, listApps, saveSuitcase } from '@/lib/api/apps';
import { getLockStatus } from '@/lib/api/lock';
import { addApp } from '@/lib/rules/suitcase';
import { useWhenOpened } from '@/lib/use-when-opened';

/** Reads the Suitcase and saves each change at once. Both lists are read again when the app opens. */
export function useSuitcase() {
  const [packed, setPacked] = useState(getSuitcase);
  const [locked, setLocked] = useState(() => getLockStatus().id !== null);
  const [apps, setApps] = useState<InstalledApp[]>();
  const [failed, setFailed] = useState(false);

  async function readApps() {
    try {
      setApps(await listApps());
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }

  useEffect(() => {
    listApps().then(setApps, () => setFailed(true));
  }, []);

  useWhenOpened(() => {
    setPacked(getSuitcase());
    setLocked(getLockStatus().id !== null);
    void readApps();
  });

  function save(next: string[]) {
    try {
      saveSuitcase(next);
    } catch {
      // A lock may have started, or an app may have just been uninstalled. Show what is really saved.
      setLocked(getLockStatus().id !== null);
    }
    setPacked(getSuitcase());
  }

  return {
    packed,
    locked,
    apps,
    failed,
    readApps,
    /** Packs an app. False if the Suitcase is full. */
    add: (app: string): boolean => {
      const next = addApp(packed, app);
      if (next) save(next);
      return next !== null;
    },
    remove: (app: string) => save(packed.filter((other) => other !== app)),
  };
}
