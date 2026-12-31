// The top of the main pages: the streak, the app's name, the parachutes and Settings.
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { getSessions } from '@/lib/api/sessions';
import { getStats } from '@/lib/api/stats';
import { useTapGuard } from '@/lib/use-tap-guard';
import { useWhenOpened } from '@/lib/use-when-opened';
import { radius, TOUCH_SIZE } from '@/theme/tokens';
import { useThemeColors } from '@/theme/use-theme-colors';
import { AppText } from './app-text';
import { Icon } from './icon';
import { PixelText } from './pixel-text';

const read = () => ({ streak: getStats().streak(), parachutes: getSessions().parachutes().held });

/** Tapping the streak opens the Streak page. */
export function TopBar() {
  const router = useRouter();
  const colors = useThemeColors();
  const acceptsTap = useTapGuard();
  const [{ streak, parachutes }, setNumbers] = useState(read);
  // Both can change while another page or app is in front.
  useFocusEffect(useCallback(() => setNumbers(read()), []));
  useWhenOpened(() => setNumbers(read()));

  /** Above this page, so the back button returns to it. */
  function open(page: '/streak' | '/settings') {
    if (acceptsTap()) router.push(page);
  }

  const pill = [styles.pill, { backgroundColor: colors.card }];
  return (
    <View style={styles.bar}>
      <View style={styles.side}>
        <Pressable
          accessibilityHint="Opens your streak"
          accessibilityLabel={`Streak, ${streak} ${streak === 1 ? 'day' : 'days'}`}
          accessibilityRole="button"
          onPress={() => open('/streak')}
          style={styles.touch}
        >
          <View style={pill}>
            <View style={[styles.square, { backgroundColor: colors.accent }]} />
            <AppText maxFontSizeMultiplier={1.3} variant="strong">
              {streak}
            </AppText>
          </View>
        </Pressable>
      </View>
      <PixelText square={3.5} text="FOCUS" />
      <View style={[styles.side, styles.right]}>
        <View accessibilityLabel={`Parachutes left: ${parachutes}`} accessible style={pill}>
          <Icon color={colors.text} name="parachute" size={16} />
          <AppText maxFontSizeMultiplier={1.3} variant="strong">
            {parachutes}
          </AppText>
        </View>
        <Pressable
          accessibilityLabel="Settings"
          accessibilityRole="button"
          onPress={() => open('/settings')}
          style={[styles.touch, styles.gear]}
        >
          <Icon color={colors.text} name="gear" size={22} />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { minHeight: TOUCH_SIZE, flexDirection: 'row', alignItems: 'center', gap: 6 },
  side: { flex: 1, flexDirection: 'row', alignItems: 'center' },
  right: { justifyContent: 'flex-end' },
  touch: { minWidth: TOUCH_SIZE, minHeight: TOUCH_SIZE, justifyContent: 'center' },
  pill: {
    minHeight: 34,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 12,
    borderRadius: radius.pill,
  },
  square: { width: 8, height: 8 },
  // Reaches into the page's edge, so the gear lines up with the cards below.
  gear: { alignItems: 'center', marginRight: -10 },
});
