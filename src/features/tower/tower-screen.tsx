// The Tower page: one floor for each focus day, and the totals.
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { BottomBar } from '@/components/bottom-bar';
import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { Page } from '@/components/page';
import { getTower } from '@/lib/api/tower';
import { daysText } from '@/lib/rules/tower';
import { useWhenOpened } from '@/lib/use-when-opened';
import { NumberCard } from './number-card';
import { TowerStack } from './tower-stack';
import { WeekChart } from './week-chart';

const read = () => getTower().read();

/** Shows the floors, total time, streak, sessions and the last 7 days. */
export function TowerScreen() {
  const router = useRouter();
  const [tower, setTower] = useState(read);
  // Read again each time, because the day may have changed since.
  useFocusEffect(useCallback(() => setTower(read()), []));
  useWhenOpened(() => setTower(read()));
  const { floors, todayDone, streak, total, sessions, days, average } = tower;

  return (
    <Page bar={<BottomBar current="tower" />}>
      <AppText accessibilityRole="header" style={styles.title} variant="title">
        The Tower
      </AppText>

      <Card style={styles.tower}>
        <View style={styles.row}>
          <AppText variant="label">
            {floors.length === 1 ? '1 floor' : `${floors.length} floors`}
          </AppText>
          <AppText muted={!todayDone} variant="label">
            {todayDone ? 'Today done' : 'No floor yet today'}
          </AppText>
        </View>
        {floors.length > 0 ? (
          <TowerStack floors={floors} />
        ) : (
          <View style={styles.empty}>
            <AppText style={styles.center} variant="strong">
              Finish one session to build your first floor.
            </AppText>
            <Button kind="main" label="Start focusing" onPress={() => router.dismissTo('/')} />
          </View>
        )}
      </Card>

      <View style={styles.numbers}>
        <NumberCard label="Total" number={total} />
        <NumberCard label="Streak" number={daysText(streak)} />
        <NumberCard label="Sessions" number={sessions} />
      </View>

      <WeekChart average={average} days={days} />
    </Page>
  );
}

const styles = StyleSheet.create({
  // As tall as the row with the gear on the dial, so the title doesn't jump between the two pages.
  title: { minHeight: 48, textAlignVertical: 'center' },
  tower: { flexDirection: 'column', alignItems: 'stretch', paddingVertical: 14 },
  row: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 8 },
  empty: { minHeight: 180, justifyContent: 'center', gap: 20 },
  center: { textAlign: 'center' },
  numbers: { flexDirection: 'row', gap: 8 },
});
