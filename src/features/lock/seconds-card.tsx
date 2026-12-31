// The seconds of the countdown, inside a square of 36 lights that go out one by one.
import { StyleSheet, View } from 'react-native';
import Svg, { Rect } from 'react-native-svg';

import { AppText } from '@/components/app-text';
import { Card } from '@/components/card';
import { PixelText } from '@/components/pixel-text';
import { dotPlace, litDots, RING_DOTS } from '@/lib/rules/ring';
import { useThemeColors } from '@/theme/use-theme-colors';

const SIZE = 156;
const DOT = 6;

/** The lights show the whole lock, the number only the seconds. The big clock is read aloud, so this is skipped. */
export function SecondsCard({ remainingMs, totalMs }: { remainingMs: number; totalMs: number }) {
  const colors = useThemeColors();
  const lit = litDots(remainingMs, totalMs);
  const seconds = String(Math.floor(remainingMs / 1000) % 60).padStart(2, '0');
  return (
    <Card importantForAccessibility="no-hide-descendants" style={styles.card}>
      <View style={styles.square}>
        <Svg height={SIZE} style={StyleSheet.absoluteFill} width={SIZE}>
          {Array.from({ length: RING_DOTS }, (_, i) => {
            const { x, y } = dotPlace(i, SIZE - DOT);
            return (
              <Rect
                fill={i < lit ? colors.accent : colors.border}
                height={DOT}
                key={i}
                width={DOT}
                x={x}
                y={y}
              />
            );
          })}
        </Svg>
        <PixelText square={12} text={seconds} />
        <AppText maxFontSizeMultiplier={1.3} muted variant="label">
          SEC
        </AppText>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { flex: 1.5, justifyContent: 'center', paddingHorizontal: 8, paddingVertical: 12 },
  square: { width: SIZE, height: SIZE, alignItems: 'center', justifyContent: 'center', gap: 10 },
});
