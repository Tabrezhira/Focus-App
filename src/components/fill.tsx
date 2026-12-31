// The color of something chosen: it fades over the normal color. The text on it changes with it.
import { Animated, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';

import { useMotion } from '@/lib/use-motion';
import { AppText, type AppTextProps } from './app-text';

const AnimatedText = Animated.createAnimatedComponent(AppText);

interface FillProps {
  isOn: boolean;
  color: string;
  /** The corners, which must be the same as those of what it fills. */
  style?: StyleProp<ViewStyle>;
}

/** Goes first inside the view it fills. */
export function Fill({ isOn, color, style }: FillProps) {
  const opacity = useMotion(isOn ? 1 : 0);
  return (
    <Animated.View
      pointerEvents="none"
      style={[StyleSheet.absoluteFill, { backgroundColor: color }, style, { opacity }]}
    />
  );
}

interface FillTextProps extends AppTextProps {
  isOn: boolean;
  /** The normal color and the one on the fill. */
  colors: [string, string];
}

/** Text on a Fill. */
export function FillText({ isOn, colors, style, ...rest }: FillTextProps) {
  const color = useMotion(isOn ? 1 : 0, { isColor: true }).interpolate({
    inputRange: [0, 1],
    outputRange: colors,
  });
  return <AnimatedText {...rest} style={[style, { color }]} />;
}
