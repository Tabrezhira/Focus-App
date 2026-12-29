// The dial: a strip of ticks that turns under an orange needle. Android's own scrolling moves it.
import { useEffect, useRef, useState } from 'react';
import { ScrollView, StyleSheet, View, type ScrollViewInstance } from 'react-native';

import { AppText } from '@/components/app-text';
import { MAX_MINUTES, MIN_MINUTES, minutesAt, stepOf, STEPS } from '@/lib/rules/dial';
import { radius } from '@/theme/tokens';
import { useThemeColors } from '@/theme/use-theme-colors';

const TICK_SPACE = 16;

/** Every 15 minutes has a longer tick, a number and a stronger click. */
export const isMajor = (minutes: number) => minutes % 15 === 0;

interface DialProps {
  minutes: number;
  onTurn: (minutes: number) => void;
}

/** Chooses 5 to 180 minutes. Screen readers move it with up and down. */
export function Dial({ minutes, onTurn }: DialProps) {
  const colors = useThemeColors();
  const strip = useRef<ScrollViewInstance>(null);
  const [width, setWidth] = useState(0);
  // Only the first position. If this followed the length, the strip would jump under the finger.
  const [start] = useState(() => ({ x: stepOf(minutes) * TICK_SPACE, y: 0 }));
  // The length the strip shows. If minutes differs, a button changed it and the strip must follow.
  const shown = useRef(minutes);
  // While a button moves the strip, the ticks passing by don't count.
  const byFinger = useRef(false);

  useEffect(() => {
    if (minutes === shown.current) return;
    byFinger.current = false;
    shown.current = minutes;
    strip.current?.scrollTo({ x: stepOf(minutes) * TICK_SPACE, animated: true });
  }, [minutes]);

  function follow(turned: number) {
    const next = minutesAt(turned, TICK_SPACE);
    if (!byFinger.current || next === shown.current) return;
    shown.current = next;
    onTurn(next);
  }

  return (
    <View
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      accessibilityLabel="Session length"
      accessibilityRole="adjustable"
      accessibilityValue={{
        min: MIN_MINUTES,
        max: MAX_MINUTES,
        now: minutes,
        text: `${minutes} minutes`,
      }}
      accessible
      onAccessibilityAction={({ nativeEvent }) =>
        onTurn(minutes + (nativeEvent.actionName === 'increment' ? 5 : -5))
      }
      onLayout={({ nativeEvent }) => setWidth(nativeEvent.layout.width)}
      style={[styles.dial, { backgroundColor: colors.cardAlt, borderColor: colors.border }]}
    >
      {width > 0 ? (
        <ScrollView
          contentContainerStyle={{ paddingHorizontal: (width - TICK_SPACE) / 2 - 1 }}
          contentOffset={start}
          horizontal
          // The dial around it speaks for the whole strip.
          importantForAccessibility="no-hide-descendants"
          onScroll={({ nativeEvent }) => follow(nativeEvent.contentOffset.x)}
          onScrollBeginDrag={() => {
            byFinger.current = true;
          }}
          overScrollMode="never"
          ref={strip}
          scrollEventThrottle={16}
          showsHorizontalScrollIndicator={false}
          snapToInterval={TICK_SPACE}
        >
          {STEPS.map((step) => (
            <View key={step} style={styles.tickSpace}>
              <View
                style={[
                  isMajor(step) ? styles.majorTick : styles.tick,
                  { backgroundColor: isMajor(step) ? colors.dialTickMajor : colors.dialTick },
                ]}
              />
              {isMajor(step) ? (
                <AppText allowFontScaling={false} muted style={styles.number} variant="label">
                  {step}
                </AppText>
              ) : null}
            </View>
          ))}
        </ScrollView>
      ) : null}
      <View pointerEvents="none" style={[styles.needle, { backgroundColor: colors.accent }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  dial: { height: 112, overflow: 'hidden', borderRadius: radius.card, borderWidth: 1 },
  tickSpace: {
    width: TICK_SPACE,
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingBottom: 34,
  },
  tick: { width: 2, height: 24, borderRadius: 1 },
  majorTick: { width: 3, height: 42, borderRadius: 1.5 },
  number: { position: 'absolute', bottom: 10, width: 40, textAlign: 'center' },
  needle: {
    position: 'absolute',
    top: 0,
    bottom: 34,
    left: '50%',
    width: 4,
    marginLeft: -2,
    borderRadius: 2,
  },
});
