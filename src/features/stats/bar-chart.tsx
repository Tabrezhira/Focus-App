// The bars of one day, month or year.
import { Animated, StyleSheet } from 'react-native';

import { Build } from '@/components/build';
import { TopCard } from '@/components/top-card';
import { useMotion } from '@/lib/use-motion';
import { useThemeColors } from '@/theme/use-theme-colors';

const BAR_SPACE = 116;
/** A time without focus keeps a small bar, so it can be seen and chosen. */
const LOWEST = 4;

interface BarChartProps {
  /** From 0 to 1. */
  heights: number[];
  chosen: number;
  /** The bar of now. Later ones are pale. Null if all are over. */
  last: number | null;
  /** All bars as text. */
  spoken: string;
}

/** Always full size and squeezed to its height, because Android can move that by itself. */
function Bar({ height, color, isLater }: { height: number; color: string; isLater: boolean }) {
  const scaleY = useMotion(Math.max(LOWEST / BAR_SPACE, height), { speed: 'page' });
  return (
    <Animated.View
      style={[
        styles.bar,
        { backgroundColor: color, transform: [{ scaleY }] },
        isLater ? styles.later : null,
      ]}
    />
  );
}

/** The chosen bar is orange. A screen reader reads all bars that have time as one text. */
export function BarChart({ heights, chosen, last, spoken }: BarChartProps) {
  const colors = useThemeColors();
  return (
    <TopCard accessibilityLabel={spoken} accessible page="stats" style={styles.card}>
      <Build columns={34} page="stats" rows={11} style={styles.bars}>
        {heights.map((height, index) => (
          <Bar
            color={index === chosen ? colors.accent : colors.text}
            height={height}
            isLater={last !== null && index > last && index !== chosen}
            key={index}
          />
        ))}
      </Build>
    </TopCard>
  );
}

const styles = StyleSheet.create({
  card: { alignItems: 'flex-end', paddingVertical: 20 },
  bars: { flex: 1, flexDirection: 'row', alignItems: 'flex-end', gap: 3 },
  bar: { flex: 1, height: BAR_SPACE, transformOrigin: 'bottom' },
  later: { opacity: 0.3 },
});
