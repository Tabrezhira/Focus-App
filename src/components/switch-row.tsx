// A setting that is on or off. The whole row can be tapped.
import { Pressable, StyleSheet } from 'react-native';

import { TOUCH_SIZE } from '@/theme/tokens';
import { AppText } from './app-text';
import { Switch } from './switch';

interface SwitchRowProps {
  label: string;
  value: boolean;
  onChange: (value: boolean) => void;
}

/** A label with a switch. */
export function SwitchRow({ label, value, onChange }: SwitchRowProps) {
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
      <Switch isOn={value} />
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
});
