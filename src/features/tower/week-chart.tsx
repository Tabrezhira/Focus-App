// The chart with the minutes of the last 7 days. Today is the last bar.
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Card } from '@/components/card';
import { barHeights, type ChartDay } from '@/lib/rules/tower';
import { useThemeColors } from '@/theme/use-theme-colors';

const BAR_SPACE = 90;

/** Seven bars with their minutes. A screen reader reads the average and every day as one text. */
export function WeekChart({ days, average }: { days: ChartDay[]; average: number }) {
  const colors = useThemeColors();
  const heights = barHeights(days);
  const spoken = [`Last 7 days, average ${average} minutes a day`, ...days.map((d) => d.spoken)];
  return (
    <Card accessibilityLabel={spoken.join('. ')} accessible style={styles.card}>
      <View style={styles.title}>
        <AppText muted variant="label">
          Last 7 days (min)
        </AppText>
        <AppText variant="label">Average {average}</AppText>
      </View>
      <View style={styles.bars}>
        {days.map(({ day, letter, minutes }, index) => {
          const isToday = index === days.length - 1;
          return (
            <View key={day} style={styles.day}>
              <AppText
                adjustsFontSizeToFit
                maxFontSizeMultiplier={1.3}
                muted={!isToday}
                numberOfLines={1}
                variant="label"
              >
                {minutes}
              </AppText>
              <View
                style={[
                  styles.bar,
                  {
                    // A day without a session keeps a thin line.
                    height: Math.max(2, (heights[index] ?? 0) * BAR_SPACE),
                    backgroundColor: isToday ? colors.accent : colors.textMuted,
                  },
                ]}
              />
              <AppText maxFontSizeMultiplier={1.5} muted={!isToday} variant="label">
                {letter}
              </AppText>
            </View>
          );
        })}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'column', alignItems: 'stretch', gap: 16, paddingVertical: 14 },
  title: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 8 },
  bars: { flexDirection: 'row', alignItems: 'flex-end', gap: 8 },
  day: { flex: 1, alignItems: 'center', gap: 6 },
  bar: { width: '100%', maxWidth: 26, borderTopLeftRadius: 4, borderTopRightRadius: 4 },
});
