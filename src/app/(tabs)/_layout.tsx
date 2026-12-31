// The 4 main pages. They stay ready beside each other, so one can turn into another without a gap.
import { Tabs } from 'expo-router/js-tabs';
import { useEffect, useState } from 'react';

import { usePermissions } from '@/features/allow-access/use-permissions';
import { useSessionState } from '@/features/session/session-state';
import { MOTION } from '@/lib/rules/motion';
import { allOn } from '@/lib/rules/setup';
import { useLessMotion } from '@/lib/use-accessibility';

/** The back button leads to Start from every main page. */
export const unstable_settings = { anchor: 'index' };

/** The other pages are made this long after Start, so the app opens as fast as before. */
const READY_AFTER_MS = 500;

// The pages move their own parts, see page-turn.ts. This only keeps the old page in view until it has gone.
const bothInView = {
  transitionSpec: { animation: 'timing', config: { duration: MOTION.turn } },
  sceneStyleInterpolator: () => ({ sceneStyle: {} }),
} as const;

/** Each page has its own bottom bar, so the one of the tabs is empty. */
export default function MainPages() {
  const { active, ended } = useSessionState();
  const ready = allOn(usePermissions());
  const lessMotion = useLessMotion();
  const [isWarm, setIsWarm] = useState(false);
  const isOpen = ready && !active && !ended;
  useEffect(() => {
    if (!isOpen) return;
    const timer = setTimeout(() => setIsWarm(true), READY_AFTER_MS);
    return () => {
      clearTimeout(timer);
      // After a lock, Start comes first again.
      setIsWarm(false);
    };
  }, [isOpen]);
  return (
    <Tabs
      backBehavior="initialRoute"
      screenOptions={{
        headerShown: false,
        lazy: !isWarm,
        // The color behind all of them is in the root layout.
        sceneStyle: { backgroundColor: 'transparent' },
        ...(lessMotion ? { animation: 'none' } : bothInView),
      }}
      tabBar={() => null}
    >
      <Tabs.Screen name="index" />
      {/* These close when a lock starts, a result shows or a phone setting is turned off. */}
      <Tabs.Protected guard={isOpen}>
        <Tabs.Screen name="bags" />
        <Tabs.Screen name="routines" />
        <Tabs.Screen name="stats" />
      </Tabs.Protected>
    </Tabs>
  );
}
