// Fades content in when something changes.
import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { Animated, type StyleProp, type ViewStyle } from 'react-native';

import { motionMs, type MotionSpeed } from '@/lib/rules/motion';
import { useLessMotion } from '@/lib/use-accessibility';
import { moveTo } from '@/lib/use-motion';

interface FadeProps {
  /** What is shown now. The content fades in when this changes, but not the first time. */
  change: string;
  speed?: MotionSpeed;
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
}

/** The old content goes at once, so there are never two copies. What stays the same keeps a screen reader's place. */
export function Fade({ change, speed = 'small', style, children }: FadeProps) {
  const duration = motionMs(speed, useLessMotion());
  const [opacity] = useState(() => new Animated.Value(1));
  const shown = useRef(change);
  // Before the new content is drawn, or it would show for a moment and then fade in.
  useLayoutEffect(() => {
    if (shown.current !== change && duration > 0) opacity.setValue(0);
    shown.current = change;
    return moveTo(opacity, 1, duration);
  }, [change, duration, opacity]);
  return <Animated.View style={[style, { opacity }]}>{children}</Animated.View>;
}
