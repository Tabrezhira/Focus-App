// The normal lock and the Pomodoro lie on top of each other on the Start page, so one can turn into the other.
import type { ReactNode } from 'react';
import { Animated, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';

interface ModeLayerProps {
  mode: 'normal' | 'pomodoro';
  /** From 0, a normal lock, to 1, a Pomodoro. */
  turn: Animated.Value;
  isShown: boolean;
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
}

/** The Pomodoro is below and decides the size, so nothing moves. The normal lock covers it exactly. */
export function ModeLayer({ mode, turn, isShown, style, children }: ModeLayerProps) {
  // They overlap in time. If one only came after the other had gone, the cards would blink.
  const opacity = turn.interpolate(
    mode === 'normal'
      ? { inputRange: [0, 0.15, 1], outputRange: [1, 1, 0] }
      : { inputRange: [0, 0.35, 1], outputRange: [0, 1, 1] },
  );
  return (
    <Animated.View
      importantForAccessibility={isShown ? 'auto' : 'no-hide-descendants'}
      pointerEvents={isShown ? 'auto' : 'none'}
      style={[mode === 'normal' ? StyleSheet.absoluteFill : null, style, { opacity }]}
    >
      {children}
    </Animated.View>
  );
}
