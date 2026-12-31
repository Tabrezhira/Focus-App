// The 3 bags and the apps to choose from.
import { useEffect, useState } from 'react';

import type { InstalledApp } from '@/lib/api/app-list';
import { chooseBag, getBags, listApps, saveBag } from '@/lib/api/apps';
import { getLockStatus } from '@/lib/api/lock';
import { addApp, packedIn } from '@/lib/rules/bags';
import { useWhenOpened } from '@/lib/use-when-opened';

/** Reads the bags and saves each change at once. Everything is read again when the app opens. */
export function useBags() {
  const [bags, setBags] = useState(getBags);
  const [locked, setLocked] = useState(() => getLockStatus().id !== null);
  const [apps, setApps] = useState<InstalledApp[]>();
  const [failed, setFailed] = useState(false);
  const packed = packedIn(bags);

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
    setBags(getBags());
    setLocked(getLockStatus().id !== null);
    void readApps();
  });

  function change(save: () => void) {
    try {
      save();
    } catch {
      // A lock may have started, or an app may have just been uninstalled. Show what is really saved.
      setLocked(getLockStatus().id !== null);
    }
    setBags(getBags());
  }

  return {
    chosen: bags.chosen,
    packed,
    locked,
    apps,
    failed,
    readApps,
    choose: (bag: number) => change(() => chooseBag(bag)),
    /** Packs an app in the chosen bag. False if it is full. */
    add: (app: string): boolean => {
      const next = addApp(packed, app);
      if (next) change(() => saveBag(bags.chosen, next));
      return next !== null;
    },
    remove: (app: string) =>
      change(() =>
        saveBag(
          bags.chosen,
          packed.filter((other) => other !== app),
        ),
      ),
  };
}
