// A strip of lines that moves under an orange one, with arrows below it. Android's own scrolling moves it.
import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View, type ScrollViewInstance } from 'react-native';

import { createRepeat } from '@/lib/rules/repeat';
import { useLessMotion } from '@/lib/use-accessibility';
import { radius, TOUCH_SIZE } from '@/theme/tokens';
import { useThemeColors } from '@/theme/use-theme-colors';
import { Icon } from './icon';

const SPACE = 10;

interface RulerProps {
  label: string;
  value: number;
  min: number;
  max: number;
  /** The last line, if the arrows can go further than the strip. */
  lastLine?: number;
  /** Every so many lines there is a longer one. */
  longEvery: number;
  /** The value in words. */
  spoken: string;
  /** May get a value outside min and max. */
  onChange: (value: number) => void;
}

/** Chooses a number. Screen readers move it with up and down. */
export function Ruler(props: RulerProps) {
  const { label, value, min, max, lastLine = max, longEvery, spoken, onChange } = props;
  const colors = useThemeColors();
  const lessMotion = useLessMotion();
  const strip = useRef<ScrollViewInstance>(null);
  const [height, setHeight] = useState(0);
  const [held, setHeld] = useState<-1 | 0 | 1>(0);
  const line = Math.min(value, lastLine);
  // Only the first position. If this followed the value, the strip would jump under the finger.
  const [start] = useState(() => ({ x: 0, y: (line - min) * SPACE }));
  // The line the strip shows. If the value differs, something else changed it and the strip must follow.
  const shown = useRef(line);
  // While the strip moves by itself, the lines passing by don't count.
  const byFinger = useRef(false);

  useEffect(() => {
    if (line === shown.current) return;
    // One step at a time doesn't need a movement, and a held arrow would be faster than it.
    const animated = !lessMotion && Math.abs(line - shown.current) > 1;
    byFinger.current = false;
    shown.current = line;
    strip.current?.scrollTo({ y: (line - min) * SPACE, animated });
  }, [line, min, lessMotion]);

  const step = useEffectEvent(() => onChange(value + held));
  useEffect(() => {
    if (held === 0) return;
    const repeat = createRepeat(() => step());
    repeat.start();
    return repeat.stop;
  }, [held]);

  function follow(moved: number) {
    const next = Math.min(lastLine, Math.max(min, min + Math.round(moved / SPACE)));
    if (!byFinger.current || next === shown.current) return;
    shown.current = next;
    onChange(next);
  }

  const lines = Array.from({ length: lastLine - min + 1 }, (_, i) => min + i);
  return (
    <View style={styles.all}>
      <View
        accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
        accessibilityLabel={label}
        accessibilityRole="adjustable"
        accessibilityValue={{ min, max, now: value, text: spoken }}
        accessible
        onAccessibilityAction={({ nativeEvent }) =>
          onChange(value + (nativeEvent.actionName === 'increment' ? 1 : -1))
        }
        onLayout={({ nativeEvent }) => setHeight(nativeEvent.layout.height)}
        style={[styles.box, { backgroundColor: colors.card }]}
      >
        {height > 0 ? (
          <ScrollView
            contentContainerStyle={{ paddingVertical: (height - SPACE) / 2 }}
            contentOffset={start}
            // The box around it speaks for the whole strip.
            importantForAccessibility="no-hide-descendants"
            nestedScrollEnabled
            onScroll={({ nativeEvent }) => follow(nativeEvent.contentOffset.y)}
            onScrollBeginDrag={() => {
              byFinger.current = true;
            }}
            overScrollMode="never"
            ref={strip}
            scrollEventThrottle={16}
            showsVerticalScrollIndicator={false}
            snapToInterval={SPACE}
          >
            {lines.map((n) => (
              <View key={n} style={styles.space}>
                <View
                  style={
                    n % longEvery === 0
                      ? [styles.longLine, { backgroundColor: colors.textMuted }]
                      : [styles.line, { backgroundColor: colors.border }]
                  }
                />
              </View>
            ))}
          </ScrollView>
        ) : null}
        <View
          pointerEvents="none"
          style={[styles.needle, { top: height / 2 - 3, backgroundColor: colors.accent }]}
        />
      </View>

      <View style={[styles.arrows, { backgroundColor: colors.card }]}>
        {([1, -1] as const).map((by) => {
          const isOff = by === 1 ? value >= max : value <= min;
          return (
            <Pressable
              accessibilityLabel={`${label}, ${by === 1 ? 'more' : 'less'}`}
              accessibilityRole="button"
              accessibilityState={{ disabled: isOff }}
              delayLongPress={350}
              key={by}
              onLongPress={() => setHeld(by)}
              onPress={() => onChange(value + by)}
              onPressOut={() => setHeld(0)}
              // Never really switched off, because then a held arrow would not notice that it is let go.
              style={[styles.arrow, isOff ? styles.off : null]}
            >
              <Icon color={colors.text} name={by === 1 ? 'up' : 'down'} size={24} />
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  all: { flex: 1, gap: 8 },
  box: { flex: 1, minHeight: 100, overflow: 'hidden', borderRadius: radius.card },
  space: { height: SPACE, alignItems: 'center', justifyContent: 'center' },
  line: { width: 34, height: 2, borderRadius: 1 },
  longLine: { width: 50, height: 2, borderRadius: 1 },
  needle: {
    position: 'absolute',
    left: '50%',
    width: 56,
    height: 6,
    marginLeft: -28,
    borderRadius: 3,
  },
  arrows: { borderRadius: radius.card, paddingVertical: 2 },
  arrow: { minHeight: TOUCH_SIZE, alignItems: 'center', justifyContent: 'center' },
  off: { opacity: 0.35 },
});
