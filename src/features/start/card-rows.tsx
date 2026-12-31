// Two rows of cards with the round-cornered tomato button where they meet.
import { useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { Icon } from '@/components/icon';
import { Press } from '@/components/press';
import { radius, TOUCH_SIZE } from '@/theme/tokens';
import { useThemeColors } from '@/theme/use-theme-colors';

const SPACE = 8;

interface CardRowsProps {
  first: ReactNode;
  second: ReactNode;
  isPomodoro: boolean;
  /** Switches between a normal lock and a Pomodoro. */
  onSwitch: () => void;
}

/** The second row is taller. */
export function CardRows({ first, second, isPomodoro, onSwitch }: CardRowsProps) {
  const colors = useThemeColors();
  const [firstHeight, setFirstHeight] = useState<number | null>(null);
  return (
    <View style={styles.all}>
      <View
        onLayout={({ nativeEvent }) => setFirstHeight(nativeEvent.layout.height)}
        style={[styles.row, styles.first]}
      >
        {first}
      </View>
      <View style={[styles.row, styles.second]}>{second}</View>
      {firstHeight === null ? null : (
        <View
          pointerEvents="box-none"
          style={[styles.middle, { top: firstHeight + (SPACE - TOUCH_SIZE) / 2 }]}
        >
          <Press
            accessibilityLabel="Pomodoro"
            accessibilityRole="switch"
            accessibilityState={{ checked: isPomodoro }}
            onPress={onSwitch}
            sink={0.94}
            style={[styles.button, { backgroundColor: colors.accent }]}
          >
            <Icon color={colors.onAccent} name="tomato" size={24} />
          </Press>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  all: { flex: 1, gap: SPACE },
  row: { flexDirection: 'row', gap: SPACE },
  first: { flexGrow: 2 },
  second: { flexGrow: 3 },
  middle: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
  button: {
    width: TOUCH_SIZE,
    height: TOUCH_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.button,
  },
});
