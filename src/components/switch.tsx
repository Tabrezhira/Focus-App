// The drawing of a switch. The row around it handles taps and screen readers.
import { StyleSheet, View } from 'react-native';

import { radius } from '@/theme/tokens';
import { useThemeColors } from '@/theme/use-theme-colors';

/** A switch. The thumb's side shows the state, not only the color. */
export function Switch({ isOn }: { isOn: boolean }) {
  const colors = useThemeColors();
  return (
    <View
      style={[
        styles.track,
        {
          alignItems: isOn ? 'flex-end' : 'flex-start',
          backgroundColor: isOn ? colors.accent : colors.cardAlt,
          borderColor: isOn ? colors.accent : colors.textMuted,
        },
      ]}
    >
      <View
        style={[styles.thumb, { backgroundColor: isOn ? colors.onAccent : colors.textMuted }]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    width: 52,
    height: 30,
    justifyContent: 'center',
    padding: 4,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  thumb: { width: 20, height: 20, borderRadius: radius.pill },
});
