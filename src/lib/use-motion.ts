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
/** Soft at both ends, for a change that the eye should follow. */
const glide = (part: number) => (part < 0.5 ? 4 * part ** 3 : 1 - (2 - 2 * part) ** 3 / 2);

/**
 * Moves a value and returns what stops it. With 0 milliseconds it still runs as a motion, because a motion
 * that Android was stopped in reports its last place late, and that would undo a value that was only set.
 */
export function moveTo(
  value: Animated.Value,
  toValue: number,
  duration: number,
  { byAndroid = true, easing = soften, delay = 0 } = {},
) {
  const motion = Animated.timing(value, {
    toValue,
    duration,
    delay,
    easing,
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
  const easing = speed === 'turn' ? glide : soften;
  useEffect(
    () => moveTo(value, target, duration, { byAndroid: !isColor, easing }),
    [value, target, duration, isColor, easing],
  );
  return value;
}
