// Two rows of cards with the tomato button where they meet. The button turns a normal lock into a Pomodoro.
import { useState, type ReactNode } from 'react';
import { Animated, StyleSheet, View } from 'react-native';

import { Icon } from '@/components/icon';
import { Press } from '@/components/press';
import { radius, TOUCH_SIZE } from '@/theme/tokens';
import { useThemeColors } from '@/theme/use-theme-colors';
import { ModeLayer } from './mode-layer';

const SPACE = 8;

/** The cards of the first and the second row. */
type Rows = [ReactNode, ReactNode];

interface CardRowsProps {
  normal: Rows;
  pomodoro: Rows;
  isPomodoro: boolean;
  /** From 0, a normal lock, to 1, a Pomodoro. */
  turn: Animated.Value;
  onSwitch: () => void;
}

/** The second row is taller. */
export function CardRows({ normal, pomodoro, isPomodoro, turn, onSwitch }: CardRowsProps) {
  const colors = useThemeColors();
  const [firstHeight, setFirstHeight] = useState<number | null>(null);
  const rotate = turn.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });

  const row = (i: 0 | 1) => (
    <>
      <ModeLayer isShown={isPomodoro} mode="pomodoro" style={styles.cards} turn={turn}>
        {pomodoro[i]}
      </ModeLayer>
      <ModeLayer isShown={!isPomodoro} mode="normal" style={styles.cards} turn={turn}>
        {normal[i]}
      </ModeLayer>
    </>
  );
  return (
    <View style={styles.all}>
      <View
        onLayout={({ nativeEvent }) => setFirstHeight(nativeEvent.layout.height)}
        style={styles.first}
      >
        {row(0)}
      </View>
      <View style={styles.second}>{row(1)}</View>
      {firstHeight === null ? null : (
        <View
          pointerEvents="box-none"
          style={[styles.middle, { top: firstHeight + (SPACE - TOUCH_SIZE) / 2 }]}
        >
          <Press
            accessibilityLabel="Pomodoro"
            accessibilityRole="switch"
            accessibilityState={{ checked: isPomodoro }}
            onPress={onSwitch}
            sink={0.94}
            style={[styles.button, { backgroundColor: colors.accent }]}
          >
            <Animated.View style={{ transform: [{ rotate }] }}>
              <Icon color={colors.onAccent} name="tomato" size={24} />
            </Animated.View>
          </Press>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  all: { flex: 1, gap: SPACE },
  first: { flexGrow: 2 },
  second: { flexGrow: 3 },
  cards: { flexGrow: 1, flexDirection: 'row', gap: SPACE },
  middle: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
  button: {
    width: TOUCH_SIZE,
    height: TOUCH_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.button,
  },
});
