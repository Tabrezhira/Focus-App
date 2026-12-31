// A lying strip of lines for a time of the day, with a line for every 5 minutes. Android's own scrolling moves it.
import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { PixelRatio, ScrollView, StyleSheet, View, type ScrollViewInstance } from 'react-native';

import { LAST_LINE, lineOf, timeOf } from '@/lib/rules/routines';
import { radius } from '@/theme/tokens';
import { useThemeColors } from '@/theme/use-theme-colors';

// Whole pixels, because Android rounds the distance between two stops.
const SPACE = PixelRatio.roundToNearestPixel(10);
const HOUR = 12;
const HEIGHT = 72;
/** The line around the box. */
const EDGE = 1;
const LINES = Array.from({ length: LAST_LINE + 1 }, (_, i) => i);

interface TimeRulerProps {
  label: string;
  /** Local time, for example 09:00. */
  time: string;
  /** One higher each time something other than this ruler changes the time. */
  jumps: number;
  onChange: (time: string) => void;
}

/** Chooses a time. Screen readers move it with up and down. */
export function TimeRuler({ label, time, jumps, onChange }: TimeRulerProps) {
  const colors = useThemeColors();
  const strip = useRef<ScrollViewInstance>(null);
  const [width, setWidth] = useState(0);
  const line = lineOf(time);
  // Only the first position. If this followed the time, the strip would jump under the finger.
  const [start] = useState(() => ({ x: line * SPACE, y: 0 }));
  /** The last line that a finger moved to. */
  const shown = useRef(line);
  // While the strip moves by itself, the lines passing by don't count.
  const byFinger = useRef(false);
  const [steps, setSteps] = useState(0);

  const moveStrip = useEffectEvent(() => {
    byFinger.current = false;
    shown.current = line;
    strip.current?.scrollTo({ x: line * SPACE, animated: false });
  });
  useEffect(() => {
    if (steps > 0 || jumps > 0) moveStrip();
  }, [steps, jumps]);

  function stepBy(by: number) {
    onChange(timeOf(Math.min(LAST_LINE, Math.max(0, line + by))));
    setSteps((before) => before + 1);
  }

  function follow(moved: number) {
    const next = Math.min(LAST_LINE, Math.max(0, Math.round(moved / SPACE)));
    if (!byFinger.current || next === shown.current) return;
    shown.current = next;
    onChange(timeOf(next));
  }

  // The empty part before the first line and after the last one. It gets gray lines that can't be reached.
  const room = Math.max(0, (width - SPACE) / 2);
  const extra = Array.from({ length: Math.ceil(room / SPACE) }, (_, i) => (i + 1) * SPACE);
  return (
    <View
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      accessibilityLabel={label}
      accessibilityRole="adjustable"
      accessibilityValue={{ text: time }}
      accessible
      onAccessibilityAction={({ nativeEvent }) =>
        stepBy(nativeEvent.actionName === 'increment' ? 1 : -1)
      }
      onLayout={({ nativeEvent }) => setWidth(nativeEvent.layout.width - 2 * EDGE)}
      style={[styles.box, { backgroundColor: colors.background, borderColor: colors.border }]}
    >
      {width > 0 ? (
        <ScrollView
          contentContainerStyle={{ paddingHorizontal: room }}
          contentOffset={start}
          horizontal
          // The box around it speaks for the whole strip.
          importantForAccessibility="no-hide-descendants"
          onScroll={({ nativeEvent }) => follow(nativeEvent.contentOffset.x)}
          onScrollBeginDrag={() => {
            byFinger.current = true;
          }}
          overScrollMode="never"
          ref={strip}
          scrollEventThrottle={16}
          showsHorizontalScrollIndicator={false}
          snapToInterval={SPACE}
          style={StyleSheet.absoluteFill}
        >
          {(['left', 'right'] as const).map((side) =>
            extra.map((distance) => (
              <View
                key={`${side}-${distance}`}
                style={[styles.space, styles.outside, { [side]: room - distance }]}
              >
                <View style={[styles.line, { backgroundColor: colors.border }]} />
              </View>
            )),
          )}
          {LINES.map((n) => (
            <View key={n} style={styles.space}>
              <View
                style={[
                  n % HOUR === 0 ? styles.longLine : styles.line,
                  { backgroundColor: colors.textMuted },
                ]}
              />
            </View>
          ))}
        </ScrollView>
      ) : null}
      {/* The lines get fainter to the sides. */}
      {[44, 22].map((size) =>
        (['left', 'right'] as const).map((side) => (
          <View
            key={`${side}-${size}`}
            pointerEvents="none"
            style={[styles.veil, { [side]: 0, width: size, backgroundColor: colors.background }]}
          />
        )),
      )}
      {(['top', 'bottom'] as const).map((side) => (
        <View
          key={side}
          pointerEvents="none"
          style={[
            styles.needle,
            { [side]: 0, left: width / 2 - 1.5, backgroundColor: colors.accent },
          ]}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { height: HEIGHT, overflow: 'hidden', borderRadius: radius.button, borderWidth: EDGE },
  space: {
    width: SPACE,
    height: HEIGHT - 2 * EDGE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  outside: { position: 'absolute', top: 0 },
  line: { width: 1, height: 32, borderRadius: 1 },
  longLine: { width: 2, height: 32, borderRadius: 1 },
  needle: { position: 'absolute', width: 3, height: 19 },
  veil: { position: 'absolute', top: 0, bottom: 0, opacity: 0.5 },
});
