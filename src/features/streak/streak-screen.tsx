// The Streak page: days in a row, shields and the best numbers.
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Card } from '@/components/card';
import { Icon } from '@/components/icon';
import { Page } from '@/components/page';
import { PixelText } from '@/components/pixel-text';
import { getStats } from '@/lib/api/stats';
import { MAX_HELD, shortDate } from '@/lib/rules/parachutes';
import { compactTime, spokenTime } from '@/lib/rules/stats';
import { savedText, squareRows } from '@/lib/rules/streak';
import { useWhenOpened } from '@/lib/use-when-opened';
import { radius, TOUCH_SIZE } from '@/theme/tokens';
import { useThemeColors } from '@/theme/use-theme-colors';

const read = () => getStats().streakPage();

/** A square for each day of the streak, 7 in a row. Today, once it counts, is the last one of the top row. */
function Squares({ count, todayCounts }: { count: number; todayCounts: boolean }) {
  const colors = useThemeColors();
  return (
    <View style={styles.squares}>
      {squareRows(count).map((days, row) => (
        <View key={row} style={styles.row}>
          {Array.from({ length: 7 }, (_, i) => (
            <View
              key={i}
              style={[styles.square, i < days ? { backgroundColor: colors.text } : null]}
            >
              {row === 0 && i === days - 1 && todayCounts ? (
                <View style={[styles.today, { backgroundColor: colors.accent }]} />
              ) : null}
            </View>
          ))}
        </View>
      ))}
    </View>
  );
}

/** Opened with the streak at the top of each page. */
export function StreakScreen() {
  const router = useRouter();
  const colors = useThemeColors();
  const [page, setPage] = useState(read);
  // Read again each time, because the day may have changed since.
  useFocusEffect(useCallback(() => setPage(read()), []));
  useWhenOpened(() => setPage(read()));
  const { run, todayCounts, shields, best, total, average, longest } = page;

  const number = (value: string, label: string, spoken: string) => (
    <Card accessibilityLabel={`${label}, ${spoken}`} accessible kind="quiet" style={styles.number}>
      <AppText maxFontSizeMultiplier={1.3} variant="title">
        {value}
      </AppText>
      <AppText maxFontSizeMultiplier={1.5} muted style={styles.center}>
        {label}
      </AppText>
    </Card>
  );
  const time = (seconds: number, label: string) =>
    number(compactTime(seconds), label, spokenTime(seconds));

  return (
    <Page>
      <View style={styles.top}>
        <Pressable
          accessibilityLabel="Back"
          accessibilityRole="button"
          onPress={() => router.back()}
          style={styles.back}
        >
          <View style={[styles.pill, { backgroundColor: colors.card }]}>
            <Icon color={colors.text} name="back" size={18} />
            <AppText maxFontSizeMultiplier={1.3} variant="strong">
              Streak
            </AppText>
          </View>
        </Pressable>
        <View
          accessibilityLabel={`Shields: ${shields} of ${MAX_HELD}`}
          accessible
          style={[styles.pill, { backgroundColor: colors.card }]}
        >
          <Icon color={colors.text} name="shield" size={18} />
          <AppText maxFontSizeMultiplier={1.3} variant="strong">
            {`${shields} of ${MAX_HELD}`}
          </AppText>
        </View>
      </View>

      <View style={styles.run}>
        <PixelText
          label={`${run.count} ${run.count === 1 ? 'day' : 'days'} in a row`}
          square={20}
          text={String(run.count)}
        />
        <AppText importantForAccessibility="no" variant="strong">
          {run.count === 1 ? 'Day in a row' : 'Days in a row'}
        </AppText>
        <Squares count={run.count} todayCounts={todayCounts} />
        <AppText style={styles.center} variant="strong">
          {run.first
            ? `Since ${shortDate(run.first)} ${run.first.slice(0, 4)}`
            : 'Finish a lock of 5 minutes or more to start a streak'}
        </AppText>
        {run.saved.length > 0 ? (
          <AppText muted style={styles.center}>
            {savedText(run.saved)}
          </AppText>
        ) : null}
        <AppText muted style={styles.center}>
          7 days in a row give you a shield. It saves your streak when you miss a day.
        </AppText>
      </View>

      <View style={styles.numbers}>
        {time(best, 'Best day')}
        {time(total, 'Total time')}
        {time(average, 'Average a day')}
        {number(String(longest), 'Longest streak', `${longest} ${longest === 1 ? 'day' : 'days'}`)}
      </View>
    </Page>
  );
}

const styles = StyleSheet.create({
  center: { textAlign: 'center' },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  back: { minHeight: TOUCH_SIZE, justifyContent: 'center' },
  pill: {
    minHeight: 36,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 12,
    borderRadius: radius.pill,
  },
  run: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 14,
    paddingVertical: 20,
  },
  squares: { gap: 4 },
  row: { flexDirection: 'row', gap: 4 },
  square: { width: 28, height: 28, alignItems: 'center', justifyContent: 'center' },
  today: { width: 12, height: 12 },
  numbers: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  number: {
    // Two in a row, with the space between them.
    flexBasis: '45%',
    flexGrow: 1,
    minHeight: 84,
    flexDirection: 'column',
    justifyContent: 'center',
    gap: 2,
  },
});
