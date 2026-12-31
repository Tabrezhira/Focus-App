// A small square for each part of a Pomodoro.
import { StyleSheet, View } from 'react-native';

import { useThemeColors } from '@/theme/use-theme-colors';

/** Orange where `parts` is true, else gray. Screen readers skip it. */
export function PartSquares({ parts, size }: { parts: boolean[]; size: number }) {
  const colors = useThemeColors();
  return (
    <View style={styles.row}>
      {parts.map((isOrange, i) => (
        <View
          key={i}
          style={{
            width: size,
            height: size,
            backgroundColor: isOrange ? colors.accent : colors.textMuted,
          }}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 5 },
});
