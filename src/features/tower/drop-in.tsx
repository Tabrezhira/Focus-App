// Lets a new floor drop into place, unless the phone asks for less animation.
import { useEffect, useState, type ReactNode } from 'react';
import { AccessibilityInfo, Animated, StyleSheet } from 'react-native';

import { forgetNewFloor } from './new-floor';

/** The page has to be on the screen first, or the movement is missed. */
const WAIT_MS = 250;

/** Moves its children in from above, once. */
export function DropIn({ children }: { children: ReactNode }) {
  const [progress] = useState(() => new Animated.Value(0));

  useEffect(() => {
    let isOpen = true;
    function move(reduced: boolean) {
      if (!isOpen) return;
      forgetNewFloor();
      if (reduced) progress.setValue(1);
      else
        Animated.timing(progress, {
          toValue: 1,
          delay: WAIT_MS,
          duration: 400,
          // Fast at first, then slowing down, like something landing.
          easing: (time) => 1 - (1 - time) ** 3,
          useNativeDriver: true,
        }).start();
    }
    // If the phone can't tell, the floor is shown without movement.
    AccessibilityInfo.isReduceMotionEnabled().then(move, () => move(true));
    return () => {
      isOpen = false;
    };
  }, [progress]);

  const translateY = progress.interpolate({ inputRange: [0, 1], outputRange: [-28, 0] });
  return (
    <Animated.View style={[styles.full, { opacity: progress, transform: [{ translateY }] }]}>
      {children}
    </Animated.View>
  );
}

const styles = StyleSheet.create({ full: { width: '100%', alignItems: 'center' } });
