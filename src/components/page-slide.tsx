// The lower part of a main page, which slides in and out sideways.
import type { ReactNode } from 'react';
import { Animated, useWindowDimensions, type StyleProp, type ViewStyle } from 'react-native';

import { pageTurn } from '@/lib/page-turn';
import type { MainPage } from '@/lib/rules/motion';

interface PageSlideProps {
  page: MainPage;
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
}

/** One page width to the side, from where its button in the bottom bar is. */
export function PageSlide({ page, style, children }: PageSlideProps) {
  const { width } = useWindowDimensions();
  const translateX = pageTurn(page).slide.interpolate({
    inputRange: [-1, 1],
    outputRange: [-width, width],
  });
  return <Animated.View style={[style, { transform: [{ translateX }] }]}>{children}</Animated.View>;
}
