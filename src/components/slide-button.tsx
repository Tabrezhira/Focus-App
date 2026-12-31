// A button that works only after sliding it all the way, so a wrong tap does nothing.
import { useEffect, useRef, useState } from 'react';
import { Animated, StyleSheet, View, type GestureResponderEvent } from 'react-native';

import { isAtEnd, slideTo } from '@/lib/rules/slide';
import { useLessMotion, useScreenReader } from '@/lib/use-accessibility';
import { radius } from '@/theme/tokens';
import { useThemeColors } from '@/theme/use-theme-colors';
import { AppText } from './app-text';
import { Button } from './button';
import { Icon } from './icon';

const KNOB = 72;
const EDGE = 6;

interface SlideButtonProps {
  /** For example "Slide to start". */
  label: string;
  /** What it does, for the button that a screen reader gets. For example "Start 45 minute lock". */
  spoken: string;
  onDone: () => void;
}

/** Sliding is hard with a screen reader, so there it is a normal button. */
export function SlideButton({ label, spoken, onDone }: SlideButtonProps) {
  const colors = useThemeColors();
  const hasScreenReader = useScreenReader();
  const lessMotion = useLessMotion();
  const [track, setTrack] = useState(0);
  const [isFull, setIsFull] = useState(false);
  /** Where the finger came down. */
  const from = useRef(0);
  const [position] = useState(() => new Animated.Value(0));

  useEffect(() => () => position.stopAnimation(), [position]);

  function goBack() {
    setIsFull(false);
    if (lessMotion) position.setValue(0);
    else Animated.timing(position, { toValue: 0, duration: 180, useNativeDriver: true }).start();
  }

  const movedBy = (event: GestureResponderEvent) => event.nativeEvent.pageX - from.current;

  function follow(event: GestureResponderEvent) {
    position.setValue(slideTo(movedBy(event), track));
    setIsFull(isAtEnd(movedBy(event), track));
  }

  // Not earlier than here: a button that disappears under a finger makes the app miss the next tap.
  function letGo(event: GestureResponderEvent) {
    goBack();
    if (isAtEnd(movedBy(event), track)) onDone();
  }

  if (hasScreenReader) return <Button kind="main" label={spoken} onPress={onDone} />;

  return (
    <View
      // For other tools, such as voice control or a switch.
      accessibilityActions={[{ name: 'activate' }]}
      accessibilityLabel={spoken}
      accessibilityRole="button"
      accessible
      onAccessibilityAction={onDone}
      onLayout={({ nativeEvent }) => setTrack(nativeEvent.layout.width - KNOB - 2 * EDGE)}
      style={[styles.track, { backgroundColor: colors.card }]}
    >
      <AppText maxFontSizeMultiplier={1.5} style={styles.label} variant="strong">
        {isFull ? 'Let go' : label}
      </AppText>
      <Animated.View
        onResponderGrant={({ nativeEvent }) => {
          from.current = nativeEvent.pageX;
        }}
        onResponderMove={follow}
        onResponderRelease={letGo}
        onResponderTerminate={goBack}
        onResponderTerminationRequest={() => false}
        onStartShouldSetResponder={() => true}
        style={[
          styles.knob,
          {
            backgroundColor: isFull ? colors.accent : colors.text,
            transform: [{ translateX: position }],
          },
        ]}
      >
        <Icon color={isFull ? colors.onAccent : colors.background} name="play" size={22} />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  track: { minHeight: 64, justifyContent: 'center', borderRadius: radius.card },
  label: { textAlign: 'center', paddingLeft: KNOB + EDGE, paddingRight: 12, paddingVertical: 8 },
  knob: {
    position: 'absolute',
    top: EDGE,
    bottom: EDGE,
    left: EDGE,
    width: KNOB,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.button,
  },
});
