// A ring of 36 lights around the countdown. They go out one by one.
import { StyleSheet, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import { AppText } from '@/components/app-text';
import { PixelText } from '@/components/pixel-text';
import { formatRemaining, spokenRemaining } from '@/lib/api/lock-status';
import { pixelWidth } from '@/lib/rules/pixels';
import { litDots, RING_DOTS } from '@/lib/rules/ring';
import { useThemeColors } from '@/theme/use-theme-colors';

const SIZE = 264;
const MIDDLE = SIZE / 2;
/** The width inside the lights. With hours, the time needs smaller squares. */
const ROOM = 220;

/** Shows the time left, as numbers and as lights. */
export function CountdownRing({ remainingMs, totalMs }: { remainingMs: number; totalMs: number }) {
  const colors = useThemeColors();
  const lit = litDots(remainingMs, totalMs);
  const time = formatRemaining(remainingMs);
  return (
    <View
      accessibilityLabel={spokenRemaining(remainingMs)}
      accessibilityRole="timer"
      accessible
      style={styles.ring}
    >
      <Svg height={SIZE} style={StyleSheet.absoluteFill} width={SIZE}>
        {Array.from({ length: RING_DOTS }, (_, i) => {
          const angle = (i / RING_DOTS) * 2 * Math.PI - Math.PI / 2;
          return (
            <Circle
              cx={MIDDLE + Math.cos(angle) * (MIDDLE - 8)}
              cy={MIDDLE + Math.sin(angle) * (MIDDLE - 8)}
              fill={i < lit ? colors.accent : colors.border}
              key={i}
              r={5}
            />
          );
        })}
      </Svg>
      <AppText maxFontSizeMultiplier={1.3} muted variant="label">
        Time left
      </AppText>
      <PixelText square={Math.min(11, Math.floor(ROOM / pixelWidth(time)))} text={time} />
    </View>
  );
}

const styles = StyleSheet.create({
  ring: {
    width: SIZE,
    height: SIZE,
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 14,
  },
});
