// The Stats page: focus time by hour, day or month, with a dial to move through it.
import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { BottomBar } from '@/components/bottom-bar';
import { Card } from '@/components/card';
import { Dial } from '@/components/dial';
import { Fill, FillText } from '@/components/fill';
import { Icon } from '@/components/icon';
import { Page } from '@/components/page';
import { PageSlide } from '@/components/page-slide';
import { Press } from '@/components/press';
import { TopBar } from '@/components/top-bar';
import { getStats } from '@/lib/api/stats';
import { click, prepareClick } from '@/lib/click';
import { useVisit } from '@/lib/page-turn';
import { localDay } from '@/lib/rules/sessions';
import {
  barHeights,
  barText,
  canGo,
  firstBar,
  goOn,
  move,
  periodOf,
  periodText,
  spokenTime,
  switchTo,
  totalText,
  type Kind,
  type Period,
} from '@/lib/rules/stats';
import { useWhenOpened } from '@/lib/use-when-opened';
import { radius, TOUCH_SIZE } from '@/theme/tokens';
import { useThemeColors } from '@/theme/use-theme-colors';
import { BarChart } from './bar-chart';

const KINDS = [
  { kind: 'day', label: 'Day' },
  { kind: 'month', label: 'Month' },
  { kind: 'year', label: 'Year' },
] as const;

/** Reads a period. Without a bar, the first one is chosen by the rules. */
function read(period: Period, bar?: number) {
  const now = new Date();
  const chart = getStats().chart(period);
  return { ...chart, period, now, bar: bar ?? firstBar(period, chart.seconds, now) };
}

const readToday = () => read(periodOf('day', localDay(new Date())));

/** Reads the same again, or what is now if it showed now. */
function readAgain(before: ReturnType<typeof read>) {
  const next = goOn(before.period, before.bar, before.now, new Date());
  return read(next.period, next.bar);
}

/** Opens on today. */
export function StatsScreen() {
  const colors = useThemeColors();
  const [shown, setShown] = useState(readToday);
  const { period, seconds, total, firstDay, bar, now } = shown;
  // Read again each time, because a lock may have ended since.
  useFocusEffect(useCallback(() => setShown(readAgain), []));
  useWhenOpened(() => setShown(readAgain));
  useVisit('stats', () => setShown(readToday()));
  useEffect(prepareClick, []);

  const today = localDay(now);
  const { text, spoken } = barText(period, bar, seconds[bar] ?? 0);
  const name = periodText(period, today);
  const isNow = periodOf(period.kind, today).first === period.first;

  function openKind(kind: Kind) {
    if (kind === period.kind) return;
    const next = switchTo(kind, period, bar, { firstDay, today });
    setShown(read(next.period, next.bar));
  }

  function choose(next: number) {
    click(false);
    setShown((before) => ({ ...before, bar: next }));
  }

  const all = seconds.flatMap((one, i) => (one >= 60 ? [barText(period, i, one).spoken] : []));
  const arrow = (by: 1 | -1) => {
    const isOff = !canGo(period, by, { firstDay, today });
    return (
      <Pressable
        accessibilityLabel={`${by === 1 ? 'Next' : 'Previous'} ${period.kind}`}
        accessibilityRole="button"
        accessibilityState={{ disabled: isOff }}
        disabled={isOff}
        onPress={() => setShown(read(move(period, by)))}
        style={[styles.arrow, isOff ? styles.off : null]}
      >
        <Icon color={colors.text} name={by === 1 ? 'next' : 'back'} size={24} />
      </Pressable>
    );
  };

  return (
    <Page isClear page="stats" bar={<BottomBar current="stats" />}>
      <TopBar />
      <BarChart
        chosen={bar}
        heights={barHeights(seconds, period.kind)}
        last={isNow ? firstBar(period, seconds, now) : null}
        spoken={`${name}, ${spokenTime(total)}. ${all.join('. ')}`}
      />
      <PageSlide page="stats" style={styles.lower}>
        <AppText style={styles.center} variant="strong">
          {firstDay === null ? 'Finish a lock to see your time here.' : text}
        </AppText>

        <Card style={styles.period}>
          {arrow(-1)}
          <AppText
            accessibilityLabel={`${name}, ${spokenTime(total)}`}
            accessibilityLiveRegion="polite"
            maxFontSizeMultiplier={1.5}
            style={[styles.fill, styles.center]}
            variant="strong"
          >
            {`${name} · ${totalText(total)}`}
          </AppText>
          {arrow(1)}
        </Card>

        <View style={styles.bottom}>
          <View accessibilityRole="tablist" style={styles.kinds}>
            {KINDS.map(({ kind, label }) => {
              const isChosen = kind === period.kind;
              return (
                <Press
                  accessibilityLabel={label}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: isChosen }}
                  key={kind}
                  onPress={() => openKind(kind)}
                  style={[styles.kind, { backgroundColor: colors.card }]}
                >
                  <Fill color={colors.text} isOn={isChosen} style={styles.corners} />
                  <FillText
                    colors={[colors.text, colors.background]}
                    isOn={isChosen}
                    maxFontSizeMultiplier={1.3}
                    variant="strong"
                  >
                    {label}
                  </FillText>
                </Press>
              );
            })}
          </View>
          <Card style={styles.dial}>
            <Dial
              count={seconds.length}
              label={{ day: 'Hour', month: 'Day', year: 'Month' }[period.kind]}
              onChange={choose}
              spoken={spoken}
              value={bar}
            />
          </Card>
        </View>
      </PageSlide>
    </Page>
  );
}

const styles = StyleSheet.create({
  lower: { flexGrow: 1, gap: 12 },
  center: { textAlign: 'center' },
  fill: { flex: 1 },
  off: { opacity: 0.35 },
  period: { paddingHorizontal: 4 },
  arrow: {
    width: TOUCH_SIZE,
    height: TOUCH_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bottom: { flexGrow: 1, minHeight: 232, flexDirection: 'row', gap: 8 },
  kinds: { width: 84, gap: 8 },
  kind: { flex: 1, alignItems: 'center', justifyContent: 'center', borderRadius: radius.card },
  corners: { borderRadius: radius.card },
  dial: { flex: 1, justifyContent: 'center', paddingHorizontal: 0 },
});
