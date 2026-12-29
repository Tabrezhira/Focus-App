// The bar at the bottom of the Focus dial, the Tower and Routines.
import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { useTapGuard } from '@/lib/use-tap-guard';
import { useThemeColors } from '@/theme/use-theme-colors';
import { AppText } from './app-text';
import { Icon } from './icon';

type Tab = 'focus' | 'tower' | 'routines';

const TABS: { id: Tab; label: string }[] = [
  { id: 'focus', label: 'Focus' },
  { id: 'tower', label: 'Tower' },
  { id: 'routines', label: 'Routines' },
];

/** Moves between the main pages. The dial is always right below the other two, so the back button leads to it. */
export function BottomBar({ current }: { current: Tab }) {
  const router = useRouter();
  const colors = useThemeColors();
  const acceptsTap = useTapGuard();

  function open(tab: Tab) {
    if (tab === current || !acceptsTap()) return;
    if (tab === 'focus') router.dismissTo('/');
    else if (current === 'focus') router.push(`/${tab}`);
    else router.replace(`/${tab}`);
  }

  return (
    <View
      accessibilityRole="tablist"
      style={[styles.bar, { backgroundColor: colors.card, borderColor: colors.border }]}
    >
      {TABS.map(({ id, label }) => {
        const isCurrent = id === current;
        return (
          <Pressable
            accessibilityLabel={label}
            accessibilityRole="tab"
            accessibilityState={{ selected: isCurrent }}
            key={id}
            onPress={() => open(id)}
            style={styles.tab}
          >
            <Icon color={isCurrent ? colors.accent : colors.textMuted} name={id} size={22} />
            <AppText maxFontSizeMultiplier={1.5} muted={!isCurrent} variant="label">
              {label}
            </AppText>
            {/* The dot shows the open page without relying on color. */}
            <View style={[styles.dot, isCurrent ? { backgroundColor: colors.accent } : null]} />
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', borderTopWidth: 1 },
  tab: { flex: 1, minHeight: 64, alignItems: 'center', justifyContent: 'center', gap: 3 },
  dot: { width: 6, height: 6, borderRadius: 3 },
});
