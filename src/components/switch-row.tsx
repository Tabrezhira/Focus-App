// A setting that is on or off. The whole row can be tapped.
import { Pressable, StyleSheet, View } from 'react-native';

import { radius, TOUCH_SIZE } from '@/theme/tokens';
import { useThemeColors } from '@/theme/use-theme-colors';
import { AppText } from './app-text';

interface SwitchRowProps {
  label: string;
  value: boolean;
  onChange: (value: boolean) => void;
}

/** A label with a switch. The thumb's side shows the state, not only the color. */
export function SwitchRow({ label, value, onChange }: SwitchRowProps) {
  const colors = useThemeColors();
  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="switch"
      accessibilityState={{ checked: value }}
      onPress={() => onChange(!value)}
      style={styles.row}
    >
      <AppText style={styles.label} variant="strong">
        {label}
      </AppText>
      <View
        style={[
          styles.track,
          {
            alignItems: value ? 'flex-end' : 'flex-start',
            backgroundColor: value ? colors.accent : colors.cardAlt,
            borderColor: value ? colors.accent : colors.textMuted,
          },
        ]}
      >
        <View
          style={[styles.thumb, { backgroundColor: value ? colors.onAccent : colors.textMuted }]}
        />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexGrow: 1,
    flexShrink: 1,
    minHeight: TOUCH_SIZE,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  label: { flex: 1 },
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
