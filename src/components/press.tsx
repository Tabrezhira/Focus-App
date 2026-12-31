// Something to tap that sinks softly while it is pressed.
import { useState } from 'react';
import {
  Animated,
  Pressable,
  type PressableProps,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { useMotion } from '@/lib/use-motion';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

interface PressProps extends Omit<PressableProps, 'style' | 'onPressIn' | 'onPressOut'> {
  /** How small it gets. Large things need less. */
  sink?: number;
  style?: StyleProp<ViewStyle>;
}

/** The tap counts at once, the motion is only for the eye. */
export function Press({ sink = 0.97, style, disabled, ...rest }: PressProps) {
  const [isPressed, setIsPressed] = useState(false);
  // Turned off under a finger, it never hears that the finger has gone.
  if (disabled && isPressed) setIsPressed(false);
  const scale = useMotion(isPressed ? sink : 1, { speed: 'press' });
  return (
    <AnimatedPressable
      {...rest}
      disabled={disabled}
      onPressIn={() => setIsPressed(true)}
      onPressOut={() => setIsPressed(false)}
      style={[style, { transform: [{ scale }] }]}
    />
  );
}
