// A square text that builds itself up from scattered squares when it first appears.
import { useState } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { PIXEL_HEIGHT, pixelParts, pixelWidth } from '@/lib/rules/pixels';
import { useMotion } from '@/lib/use-motion';
import { PixelText } from './pixel-text';

const PARTS = 8;
/** The groups lie on the text until here, and then the text itself takes over. */
const DONE = 0.98;

interface PixelBuildProps {
  text: string;
  square: number;
  color: string;
}

/** Later changes of the text show at once. */
export function PixelBuild({ text, square, color }: PixelBuildProps) {
  const progress = useMotion(1, { speed: 'turn', from: 0 });
  // The text it began with. Its groups are only seen while it builds.
  const [first] = useState(() => ({ parts: pixelParts(text, PARTS), width: pixelWidth(text) }));
  const whole = progress.interpolate({
    inputRange: [0, DONE - 0.01, DONE, 1],
    outputRange: [0, 0, 1, 1],
  });
  return (
    <View>
      {first.parts.map((path, i) => {
        const begin = 0.2 + (i / PARTS) * 0.5;
        const opacity = progress.interpolate({
          inputRange: [0, begin, begin + 0.2, DONE, 1],
          outputRange: [0, 0, 1, 1, 0],
        });
        return (
          <Animated.View
            key={i}
            pointerEvents="none"
            style={[StyleSheet.absoluteFill, { opacity }]}
          >
            <Svg
              accessible={false}
              height={PIXEL_HEIGHT * square}
              viewBox={`0 0 ${first.width} ${PIXEL_HEIGHT}`}
              width={first.width * square}
            >
              <Path d={path} fill={color} />
            </Svg>
          </Animated.View>
        );
      })}
      <Animated.View style={{ opacity: whole }}>
        <PixelText color={color} square={square} text={text} />
      </Animated.View>
    </View>
  );
}
