// The tall switch beside the tabs: up is on, down is off.
import { Animated, Pressable, StyleSheet, View } from 'react-native';

import { Fill } from '@/components/fill';
import { Icon } from '@/components/icon';
import { useMotion } from '@/lib/use-motion';
import { radius } from '@/theme/tokens';
import { useThemeColors } from '@/theme/use-theme-colors';

export const SWITCH_WIDTH = 60;
const EDGE = 4;
const KNOB = 38;

interface RoutineSwitchProps {
  name: string;
  isOn: boolean;
  /** A routine that isn't saved yet can't be switched. */
  disabled: boolean;
  onPress: () => void;
}

/** The knob's place shows the state, not only its color. */
export function RoutineSwitch({ name, isOn, disabled, onPress }: RoutineSwitchProps) {
  const colors = useThemeColors();
  const translateY = useMotion(isOn ? 0 : KNOB + EDGE);
  const lock = useMotion(isOn ? 1 : 0);
  return (
    <Pressable
      accessibilityLabel={`${name} is on`}
      accessibilityRole="switch"
      accessibilityState={{ checked: isOn, disabled }}
      disabled={disabled}
      onPress={onPress}
      style={[styles.track, { backgroundColor: colors.card }]}
    >
      <View style={styles.half}>
        <Icon color={colors.textMuted} name="lock" size={20} />
      </View>
      <Animated.View
        style={[
          styles.half,
          styles.knob,
          { backgroundColor: colors.textMuted, transform: [{ translateY }] },
        ]}
      >
        <Fill color={colors.accent} isOn={isOn} style={styles.corners} />
        <Animated.View style={{ opacity: lock }}>
          <Icon color={colors.onAccent} name="lock" size={20} />
        </Animated.View>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  track: {
    width: SWITCH_WIDTH,
    height: 2 * KNOB + 3 * EDGE,
    padding: EDGE,
    borderRadius: radius.button,
  },
  half: { height: KNOB, alignItems: 'center', justifyContent: 'center' },
  knob: { position: 'absolute', top: EDGE, left: EDGE, right: EDGE, borderRadius: 12 },
  corners: { borderRadius: 12 },
});
