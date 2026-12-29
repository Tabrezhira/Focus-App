// A button that works only after holding it for 1.5 seconds. It fills up while held.
import { useEffect, useState } from 'react';
import { AccessibilityInfo, Animated, Pressable, StyleSheet } from 'react-native';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { createHold, HOLD_MS } from '@/lib/rules/hold';
import { fonts, radius } from '@/theme/tokens';
import { useThemeColors } from '@/theme/use-theme-colors';

function useScreenReader(): boolean {
  const [isOn, setIsOn] = useState(false);
  useEffect(() => {
    AccessibilityInfo.isScreenReaderEnabled().then(setIsOn, () => undefined);
    const listener = AccessibilityInfo.addEventListener('screenReaderChanged', setIsOn);
    return () => listener.remove();
  }, []);
  return isOn;
}

/** Holding is hard with a screen reader, so there it asks a second time instead. */
export function HoldButton({ label, onDone }: { label: string; onDone: () => void }) {
  const colors = useThemeColors();
  const hasScreenReader = useScreenReader();
  const [isAsking, setIsAsking] = useState(false);
  const [isFull, setIsFull] = useState(false);
  const [fill] = useState(() => new Animated.Value(0));
  // Kept for as long as the button is on the screen, so a redraw can't restart a hold.
  const [hold] = useState(() => createHold({ onFull: () => setIsFull(true), onDone }));

  useEffect(() => () => hold.cancel(), [hold]);

  function moveTo(toValue: number, duration: number) {
    Animated.timing(fill, {
      toValue,
      duration,
      easing: (time) => time,
      useNativeDriver: true,
    }).start();
  }

  if (hasScreenReader) {
    return isAsking ? (
      <Button kind="main" label="Yes, end the session" onPress={onDone} />
    ) : (
      <Button label="End the session" onPress={() => setIsAsking(true)} />
    );
  }

  return (
    <Pressable
      accessibilityRole="button"
      onPressIn={() => {
        hold.press();
        moveTo(1, HOLD_MS);
      }}
      onPressOut={() => {
        hold.letGo();
        setIsFull(false);
        moveTo(0, 150);
      }}
      style={[styles.button, { backgroundColor: colors.card, borderColor: colors.accent }]}
    >
      <Animated.View
        style={[
          styles.fill,
          { backgroundColor: colors.accent, opacity: 0.45, transform: [{ scaleX: fill }] },
        ]}
      />
      <AppText style={styles.label} variant="strong">
        {isFull ? 'Let go to end' : label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 60,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    borderRadius: radius.button,
    borderWidth: 1,
  },
  fill: { ...StyleSheet.absoluteFill, transformOrigin: 'left' },
  label: { fontFamily: fonts.mono },
});
