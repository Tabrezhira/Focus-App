// The bars of one day, month or year.
import { StyleSheet, View } from 'react-native';

import { Card } from '@/components/card';
import { useThemeColors } from '@/theme/use-theme-colors';

const BAR_SPACE = 104;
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

/** The chosen bar is orange. A screen reader reads all bars that have time as one text. */
export function BarChart({ heights, chosen, last, spoken }: BarChartProps) {
  const colors = useThemeColors();
  return (
    <Card accessibilityLabel={spoken} accessible kind="quiet" style={styles.card}>
      {heights.map((height, index) => (
        <View
          key={index}
          style={[
            styles.bar,
            {
              height: Math.max(LOWEST, height * BAR_SPACE),
              backgroundColor: index === chosen ? colors.accent : colors.text,
            },
            last !== null && index > last && index !== chosen ? styles.later : null,
          ]}
        />
      ))}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { minHeight: 144, alignItems: 'flex-end', gap: 3, paddingVertical: 20 },
  bar: { flex: 1 },
  later: { opacity: 0.3 },
});
