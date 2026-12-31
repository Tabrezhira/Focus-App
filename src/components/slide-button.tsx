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
  icon?: 'play' | 'parachute';
  /** Which way it slides. */
  to?: 'right' | 'left';
  /** The second question, for a screen reader or a switch. Without it, one tap there is enough. */
  confirm?: string;
  disabled?: boolean;
}

/** Sliding is hard with a screen reader, so there it is a normal button. */
export function SlideButton(props: SlideButtonProps) {
  const { label, spoken, onDone, icon = 'play', to = 'right', confirm, disabled = false } = props;
  const colors = useThemeColors();
  const hasScreenReader = useScreenReader();
  const lessMotion = useLessMotion();
  const [track, setTrack] = useState(0);
  const [isFull, setIsFull] = useState(false);
  const [isAsking, setIsAsking] = useState(false);
  /** Where the finger came down. */
  const from = useRef(0);
  const [position] = useState(() => new Animated.Value(0));
  const direction = to === 'right' ? 1 : -1;

  useEffect(() => () => position.stopAnimation(), [position]);

  function goBack() {
    setIsFull(false);
    if (lessMotion) position.setValue(0);
    else Animated.timing(position, { toValue: 0, duration: 180, useNativeDriver: true }).start();
  }

  const movedBy = (event: GestureResponderEvent) =>
    (event.nativeEvent.pageX - from.current) * direction;

  function follow(event: GestureResponderEvent) {
    position.setValue(slideTo(movedBy(event), track) * direction);
    setIsFull(isAtEnd(movedBy(event), track));
  }

  // Not earlier than here: a button that disappears under a finger makes the app miss the next tap.
  function letGo(event: GestureResponderEvent) {
    goBack();
    if (isAtEnd(movedBy(event), track)) onDone();
  }

  function press() {
    if (confirm) setIsAsking(true);
    else onDone();
  }

  if (isAsking && confirm && !disabled) {
    return (
      <>
        <Button kind="main" label={confirm} onPress={onDone} />
        <Button label="No, stay" onPress={() => setIsAsking(false)} />
      </>
    );
  }
  if (hasScreenReader) {
    return <Button disabled={disabled} kind="main" label={spoken} onPress={press} />;
  }

  const knob = disabled
    ? { back: colors.cardAlt, front: colors.textMuted }
    : isFull
      ? { back: colors.accent, front: colors.onAccent }
      : { back: colors.text, front: colors.background };
  return (
    <View
      // For other tools, such as voice control or a switch.
      accessibilityActions={disabled ? [] : [{ name: 'activate' }]}
      accessibilityLabel={spoken}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      accessible
      onAccessibilityAction={press}
      onLayout={({ nativeEvent }) => setTrack(nativeEvent.layout.width - KNOB - 2 * EDGE)}
      style={[styles.track, { backgroundColor: colors.card }]}
    >
      <AppText
        maxFontSizeMultiplier={1.5}
        muted={disabled}
        style={[styles.label, to === 'right' ? styles.labelRight : styles.labelLeft]}
        variant="strong"
      >
        {isFull ? 'Let go' : label}
      </AppText>
      <Animated.View
        onResponderGrant={({ nativeEvent }) => {
          from.current = nativeEvent.pageX;
          // Without this, Android lets the page scroll away under the finger.
          return true;
        }}
        onResponderMove={follow}
        onResponderRelease={letGo}
        onResponderTerminate={goBack}
        onResponderTerminationRequest={() => false}
        onStartShouldSetResponder={() => !disabled}
        style={[
          styles.knob,
          to === 'right' ? { left: EDGE } : { right: EDGE },
          { backgroundColor: knob.back, transform: [{ translateX: position }] },
        ]}
      >
        <Icon color={knob.front} name={icon} size={22} />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  track: { minHeight: 64, justifyContent: 'center', borderRadius: radius.card },
  label: { textAlign: 'center', paddingVertical: 8 },
  labelRight: { paddingLeft: KNOB + EDGE, paddingRight: 12 },
  labelLeft: { paddingRight: KNOB + EDGE, paddingLeft: 12 },
  knob: {
    position: 'absolute',
    top: EDGE,
    bottom: EDGE,
    width: KNOB,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.button,
  },
});
