// A ring of 36 lights around the countdown. They go out one by one.
import { StyleSheet, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import { AppText } from '@/components/app-text';
import { formatRemaining } from '@/lib/api/lock-status';
import { litDots, RING_DOTS } from '@/lib/rules/ring';
import { fonts } from '@/theme/tokens';
import { useThemeColors } from '@/theme/use-theme-colors';

const SIZE = 264;
const MIDDLE = SIZE / 2;

/** Shows the time left, as numbers and as lights. */
export function CountdownRing({ remainingMs, totalMs }: { remainingMs: number; totalMs: number }) {
  const colors = useThemeColors();
  const lit = litDots(remainingMs, totalMs);
  const time = formatRemaining(remainingMs);
  const minutesLeft = Math.ceil(remainingMs / 60_000);
  return (
    <View
      accessibilityLabel={`${minutesLeft} ${minutesLeft === 1 ? 'minute' : 'minutes'} left`}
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
      <AppText
        maxFontSizeMultiplier={1.1}
        style={[styles.time, time.length > 6 ? styles.long : null]}
      >
        {time}
      </AppText>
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
  },
  time: { fontFamily: fonts.mono, fontSize: 48, fontWeight: '700' },
  // With hours, which only a routine can have.
  long: { fontSize: 36 },
});
