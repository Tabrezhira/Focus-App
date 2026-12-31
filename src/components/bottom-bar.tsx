// The bar at the bottom of the 4 main pages.
import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { useTapGuard } from '@/lib/use-tap-guard';
import { radius, TOUCH_SIZE } from '@/theme/tokens';
import { useThemeColors } from '@/theme/use-theme-colors';
import { Icon } from './icon';

const TABS = [
  { id: 'start', label: 'Start', page: '/' },
  { id: 'bags', label: 'Bags', page: '/bags' },
  { id: 'routines', label: 'Routines', page: '/routines' },
  { id: 'stats', label: 'Stats', page: '/stats' },
] as const;

type Tab = (typeof TABS)[number];

interface BottomBarProps {
  current: Tab['id'];
  /** Asked before another page opens. It opens when "go" is called. */
  onLeave?: (go: () => void) => void;
}

/** Moves between the main pages. Start is always right below the others, so the back button leads to it. */
export function BottomBar({ current, onLeave = (go) => go() }: BottomBarProps) {
  const router = useRouter();
  const colors = useThemeColors();
  const acceptsTap = useTapGuard();

  function open({ id, page }: Tab) {
    if (id === current || !acceptsTap()) return;
    onLeave(() => {
      if (page === '/') router.dismissTo(page);
      else if (current === 'start') router.push(page);
      else router.replace(page);
    });
  }

  return (
    <View accessibilityRole="tablist" style={[styles.bar, { backgroundColor: colors.card }]}>
      {TABS.map((tab) => {
        const isCurrent = tab.id === current;
        return (
          <Pressable
            accessibilityLabel={tab.label}
            accessibilityRole="tab"
            accessibilityState={{ selected: isCurrent }}
            key={tab.id}
            onPress={() => open(tab)}
            style={[styles.tab, isCurrent ? { backgroundColor: colors.accent } : null]}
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
    gap: 6,
    marginBottom: 8,
    padding: 6,
    borderRadius: radius.pill,
  },
  tab: {
    width: 60,
    height: TOUCH_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.pill,
  },
});
