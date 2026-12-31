// The 7 switches for the days a routine starts.
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { dayName, WEEK_DAYS } from '@/lib/rules/routines';
import { radius } from '@/theme/tokens';
import { useThemeColors } from '@/theme/use-theme-colors';

interface DaySwitchesProps {
  days: number[];
  onChange: (days: number[]) => void;
}

/** Monday to Sunday, in one row. A chosen day has its knob at the top. */
export function DaySwitches({ days, onChange }: DaySwitchesProps) {
  const colors = useThemeColors();
  return (
    <View style={styles.row}>
      {WEEK_DAYS.map((day) => {
        const isChosen = days.includes(day);
        const others = days.filter((other) => other !== day);
        return (
          <Pressable
            accessibilityLabel={dayName(day)}
            accessibilityRole="switch"
            accessibilityState={{ checked: isChosen }}
            key={day}
            onPress={() => onChange(isChosen ? others : [...others, day])}
            style={styles.day}
          >
            <AppText maxFontSizeMultiplier={1.5} muted={!isChosen} variant="strong">
              {dayName(day).charAt(0)}
            </AppText>
            <View
              style={[
                styles.track,
                {
                  backgroundColor: colors.background,
                  justifyContent: isChosen ? 'flex-start' : 'flex-end',
                },
              ]}
            >
              <View
                style={[
                  styles.knob,
                  { backgroundColor: isChosen ? colors.accent : colors.textMuted },
                ]}
              />
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row' },
  // The space between two days belongs to both, so there is no gap that does nothing.
  day: { flex: 1, alignItems: 'center', gap: 4, paddingHorizontal: 3 },
  track: { alignSelf: 'stretch', height: 60, padding: 4, borderRadius: radius.small },
  knob: { height: 26, borderRadius: 7 },
});
