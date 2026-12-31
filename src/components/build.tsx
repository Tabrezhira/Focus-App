// A drawing at the top of a main page that builds up from scattered squares, and breaks up when the page is left.
import type { ReactNode } from 'react';
import { Animated, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { pageTurn } from '@/lib/page-turn';
import type { MainPage } from '@/lib/rules/motion';
import { coverParts } from '@/lib/rules/pixels';
import { useThemeColors } from '@/theme/use-theme-colors';

const PARTS = 8;

interface BuildProps {
  page: MainPage;
  /** How many squares cover the drawing. */
  columns: number;
  rows: number;
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
}

/** Squares in the color of the quiet card lie on the drawing and go away in groups, so the drawing itself can change at any time. */
export function Build({ page, columns, rows, style, children }: BuildProps) {
  const colors = useThemeColors();
  const { build } = pageTurn(page);
  return (
    <View style={style}>
      {children}
      {coverParts(columns, rows, PARTS).map((path, i) => {
        const begin = 0.15 + (i / PARTS) * 0.7;
        const opacity = build.interpolate({
          inputRange: [0, begin, begin + 0.12, 1],
          outputRange: [1, 1, 0, 0],
        });
        return (
          <Animated.View
            key={i}
            pointerEvents="none"
            style={[StyleSheet.absoluteFill, { opacity }]}
          >
            <Svg
              accessible={false}
              height="100%"
              preserveAspectRatio="none"
              style={styles.cover}
              viewBox={`0 0 ${columns} ${rows}`}
              width="100%"
            >
              <Path d={path} fill={colors.cardAlt} />
            </Svg>
          </Animated.View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({ cover: { overflow: 'visible' } });
