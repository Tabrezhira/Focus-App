// The drawing of a switch. The row around it handles taps and screen readers.
import { Animated, StyleSheet, View } from 'react-native';

import { useMotion } from '@/lib/use-motion';
import { radius } from '@/theme/tokens';
import { useThemeColors } from '@/theme/use-theme-colors';
import { Fill } from './fill';

/** From one side to the other. */
const WAY = 22;

/** A switch. The thumb's side shows the state, not only the color. */
export function Switch({ isOn }: { isOn: boolean }) {
  const colors = useThemeColors();
  const translateX = useMotion(isOn ? WAY : 0);
  return (
    <View
      style={[
        styles.track,
        {
          backgroundColor: colors.cardAlt,
          borderColor: colors.textMuted,
        },
      ]}
    >
      <Fill color={colors.accent} isOn={isOn} style={styles.overBorder} />
      <Animated.View
        style={[styles.thumb, { backgroundColor: colors.textMuted, transform: [{ translateX }] }]}
      >
        <Fill color={colors.onAccent} isOn={isOn} style={styles.round} />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    width: 52,
    height: 30,
    justifyContent: 'center',
    padding: 4,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  overBorder: { top: -1, right: -1, bottom: -1, left: -1, borderRadius: radius.pill },
  round: { borderRadius: radius.pill },
  thumb: { width: 20, height: 20, borderRadius: radius.pill },
});
