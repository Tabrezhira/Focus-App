// The bar at the bottom of the 4 main pages.
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback } from 'react';
import { Animated, Pressable, StyleSheet, View } from 'react-native';

import { arrive } from '@/lib/page-turn';
import { MAIN_PAGES, motionMs, type MainPage } from '@/lib/rules/motion';
import { useLessMotion } from '@/lib/use-accessibility';
import { moveTo } from '@/lib/use-motion';
import { useTapGuard } from '@/lib/use-tap-guard';
import { radius, TOUCH_SIZE } from '@/theme/tokens';
import { useThemeColors } from '@/theme/use-theme-colors';
import { Icon } from './icon';

const TABS = [
  { id: 'start', label: 'Start', page: '/' },
  { id: 'bags', label: 'Bags', page: '/bags' },
  { id: 'routines', label: 'Routines', page: '/routines' },
  { id: 'stats', label: 'Stats', page: '/stats' },
] as const satisfies { id: MainPage; label: string; page: string }[];

type Tab = (typeof TABS)[number];

const TAB_WIDTH = 60;
const GAP = 6;
const placeOf = (id: MainPage) => MAIN_PAGES.indexOf(id);

/** Where the orange mark is. Each page has its own bar, and with one place for all of them it can glide between pages. */
const mark = new Animated.Value(0);

/** When the bar last opened a page. A page that comes much later was opened by something else. */
let openedAt = Number.NEGATIVE_INFINITY;
const isOpenedByBar = () => performance.now() - openedAt < 1000;

interface BottomBarProps {
  current: MainPage;
  /** Asked before another page opens. It opens when "go" is called. */
  onLeave?: (go: () => void) => void;
}

/** Moves between the main pages, which stay ready beside each other. */
export function BottomBar({ current, onLeave = (go) => go() }: BottomBarProps) {
  const router = useRouter();
  const colors = useThemeColors();
  // After a tap on a bar the finger is still in the same place, so the next tap is meant.
  const acceptsTap = useTapGuard(isOpenedByBar);
  const lessMotion = useLessMotion();
  const duration = motionMs('small', lessMotion);

  useFocusEffect(
    useCallback(() => {
      moveTo(mark, placeOf(current) * (TAB_WIDTH + GAP), duration);
      arrive(current, lessMotion);
    }, [current, duration, lessMotion]),
  );

  function open({ id, page }: Tab) {
    if (id === current || !acceptsTap()) return;
    onLeave(() => {
      openedAt = performance.now();
      router.navigate(page);
    });
  }

  return (
    <View accessibilityRole="tablist" style={[styles.bar, { backgroundColor: colors.card }]}>
      <Animated.View
        style={[styles.mark, { backgroundColor: colors.accent, transform: [{ translateX: mark }] }]}
      />
      {TABS.map((tab) => {
        const isCurrent = tab.id === current;
        return (
          <Pressable
            accessibilityLabel={tab.label}
            accessibilityRole="tab"
            accessibilityState={{ selected: isCurrent }}
            key={tab.id}
            onPress={() => open(tab)}
            style={styles.tab}
          >
            <Icon color={isCurrent ? colors.onAccent : colors.text} name={tab.id} size={22} />
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    alignSelf: 'center',
    flexDirection: 'row',
    gap: GAP,
    marginBottom: 8,
    padding: GAP,
    borderRadius: radius.pill,
  },
  mark: {
    position: 'absolute',
    left: GAP,
    top: GAP,
    width: TAB_WIDTH,
    height: TOUCH_SIZE,
    borderRadius: radius.pill,
  },
  tab: {
    width: TAB_WIDTH,
    height: TOUCH_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.pill,
  },
});
