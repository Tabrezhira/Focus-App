// Fades new content in when something changes.
import { useState, type ReactNode } from 'react';
import { Animated, type StyleProp, type ViewStyle } from 'react-native';

import type { MotionSpeed } from '@/lib/rules/motion';
import { useMotion } from '@/lib/use-motion';

interface FadeProps {
  /** What is shown now. When this changes, the content is made new and fades in. */
  change: string;
  speed?: MotionSpeed;
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
}

function Appear({ from, speed, style, children }: Omit<FadeProps, 'change'> & { from: number }) {
  const opacity = useMotion(1, { from, speed });
  return <Animated.View style={[style, { opacity }]}>{children}</Animated.View>;
}

/** The old content goes at once, so there are never two copies. The first content doesn't fade. */
export function Fade({ change, ...rest }: FadeProps) {
  const [shown, setShown] = useState({ change, isFirst: true });
  if (shown.change !== change) setShown({ change, isFirst: false });
  return <Appear {...rest} from={shown.isFirst ? 1 : 0} key={change} />;
}
