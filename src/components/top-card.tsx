// The card at the top of a main page. All of them have the same place and size, so it seems to stay while the pages change.
import { Animated, StyleSheet } from 'react-native';

import { pageTurn } from '@/lib/page-turn';
import type { MainPage } from '@/lib/rules/motion';
import { Card } from './card';

/** Only there while there is something on it, because the cards of two pages lie on top of each other. */
export function TopCard({
  page,
  style,
  ...rest
}: React.ComponentProps<typeof Card> & { page: MainPage }) {
  const opacity = pageTurn(page).build.interpolate({
    // At once and not as a fade: a half clear card would show the whole drawing through its squares.
    inputRange: [0, 0.0001, 1],
    outputRange: [0, 1, 1],
  });
  return (
    <Animated.View style={{ opacity }}>
      <Card {...rest} kind="quiet" style={[styles.card, style]} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({ card: { minHeight: 160 } });
