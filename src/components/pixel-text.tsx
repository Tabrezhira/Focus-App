// Big numbers and the app's name, made of squares.
import { View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { PIXEL_HEIGHT, pixelPath, pixelWidth } from '@/lib/rules/pixels';
import { useThemeColors } from '@/theme/use-theme-colors';

interface PixelTextProps {
  text: string;
  /** The size of one square. The text doesn't grow with the phone's text size, because it is already big. */
  square: number;
  /** Read aloud in place of the drawing. Without it, a screen reader skips the drawing. */
  label?: string;
  /** Without it, the page's text color. */
  color?: string;
}

/** Draws the text in the page's text color. */
export function PixelText({ text, square, label, color }: PixelTextProps) {
  const colors = useThemeColors();
  const width = pixelWidth(text);
  return (
    <View accessibilityLabel={label} accessible={label !== undefined}>
      <Svg
        accessible={false}
        height={PIXEL_HEIGHT * square}
        viewBox={`0 0 ${width} ${PIXEL_HEIGHT}`}
        width={width * square}
      >
        <Path d={pixelPath(text)} fill={color ?? colors.text} />
      </Svg>
    </View>
  );
}
