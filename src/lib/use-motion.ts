// A number that moves to its new value, for places, sizes and fades.
import { useEffect, useState } from 'react';
import { Animated } from 'react-native';

import { motionMs, type MotionSpeed } from './rules/motion';
import { useLessMotion } from './use-accessibility';

interface MotionOptions {
  speed?: MotionSpeed;
  /** Where it begins when it first appears. Without it, it begins in place. */
  from?: number;
  /** Android can't move colors of text by itself, so these are moved by the app. */
  isColor?: boolean;
}

/** Fast at first and soft at the end. */
const soften = (part: number) => 1 - (1 - part) ** 3;

/** Moves a value and returns what stops it. */
export function moveTo(value: Animated.Value, toValue: number, duration: number, byAndroid = true) {
  const motion = Animated.timing(value, {
    toValue,
    duration,
    easing: soften,
    useNativeDriver: byAndroid,
  });
  motion.start();
  return () => motion.stop();
}

/** Goes from where it is now, also in the middle of another motion. Jumps if the phone asks for less motion. */
export function useMotion(target: number, options: MotionOptions = {}): Animated.Value {
  const { speed = 'small', from = target, isColor = false } = options;
  const duration = motionMs(speed, useLessMotion());
  const [value] = useState(() => new Animated.Value(duration === 0 ? target : from));
  useEffect(() => {
    if (duration === 0) {
      value.setValue(target);
      return undefined;
    }
    return moveTo(value, target, duration, !isColor);
  }, [value, target, duration, isColor]);
  return value;
}
