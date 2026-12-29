// The drawing of the tower: one block for each floor, newest on top, in a box that scrolls.
import { useState } from 'react';
import { ScrollView, StyleSheet, View, type NativeScrollEvent } from 'react-native';

import { AppText } from '@/components/app-text';
import type { Floor } from '@/lib/rules/tower';

import { useThemeColors } from '@/theme/use-theme-colors';
import { DropIn } from './drop-in';
import { isNewFloor } from './new-floor';

/** Floors added at a time. A tower of several hundred days would open slowly if all were drawn at once. */
const STEP = 30;

/** Narrow at the top, wider below, and the same width from the ninth floor down. */
const widthOf = (index: number) => `${Math.min(96, 64 + index * 4)}%` as const;

function Block({ floor, index }: { floor: Floor; index: number }) {
  const colors = useThemeColors();
  const isNewest = index === 0;
  const color = isNewest ? colors.onAccent : colors.textMuted;
  return (
    <View
      accessibilityLabel={floor.spoken}
      accessible
      style={[
        styles.floor,
        { width: widthOf(index) },
        isNewest
          ? { backgroundColor: colors.accent, borderColor: colors.accent }
          : { backgroundColor: colors.cardAlt, borderColor: colors.border },
      ]}
    >
      <AppText maxFontSizeMultiplier={1.3} style={{ color }} variant="label">
        {floor.number}
      </AppText>
      <AppText maxFontSizeMultiplier={1.3} style={{ color }} variant="label">
        {floor.label}
      </AppText>
    </View>
  );
}

/** The floors. The newest one is orange, and drops into place the first time it is shown. */
export function TowerStack({ floors }: { floors: Floor[] }) {
  const colors = useThemeColors();
  const [drawn, setDrawn] = useState(STEP);
  const [newDay] = useState(() => floors.find(({ day }) => isNewFloor(day))?.day);

  function addBelow({ contentOffset, contentSize, layoutMeasurement }: NativeScrollEvent) {
    const left = contentSize.height - contentOffset.y - layoutMeasurement.height;
    if (left < 300 && drawn < floors.length) setDrawn(drawn + STEP);
  }

  return (
    <ScrollView
      contentContainerStyle={styles.floors}
      nestedScrollEnabled
      onScroll={({ nativeEvent }) => addBelow(nativeEvent)}
      scrollEventThrottle={100}
      style={styles.box}
    >
      {floors.slice(0, drawn).map((floor, index) => {
        const block = <Block floor={floor} index={index} key={floor.day} />;
        return floor.day === newDay ? <DropIn key={floor.day}>{block}</DropIn> : block;
      })}
      {drawn >= floors.length ? (
        <View style={[styles.ground, { backgroundColor: colors.border }]} />
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  // Cuts through a floor, so it is clear that there are more below.
  box: { maxHeight: 254 },
  floors: { alignItems: 'center', gap: 4 },
  floor: {
    minHeight: 30,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    borderRadius: 6,
    borderWidth: 1,
  },
  ground: { width: '100%', height: 6, borderRadius: 3 },
});
