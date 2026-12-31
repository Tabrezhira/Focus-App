// The 7 switches for the days a routine starts.
import { Animated, Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Fill } from '@/components/fill';
import { dayName, WEEK_DAYS } from '@/lib/rules/routines';
import { useMotion } from '@/lib/use-motion';
import { radius } from '@/theme/tokens';
import { useThemeColors } from '@/theme/use-theme-colors';

/** How far a knob goes up. */
const WAY = 26;

interface DaySwitchesProps {
  days: number[];
  onChange: (days: number[]) => void;
}

function Knob({ isChosen }: { isChosen: boolean }) {
  const colors = useThemeColors();
  const translateY = useMotion(isChosen ? -WAY : 0);
  return (
    <Animated.View
      style={[styles.knob, { backgroundColor: colors.textMuted, transform: [{ translateY }] }]}
    >
      <Fill color={colors.accent} isOn={isChosen} style={styles.corners} />
    </Animated.View>
  );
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
            <View style={[styles.track, { backgroundColor: colors.background }]}>
              <Knob isChosen={isChosen} />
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
  track: {
    alignSelf: 'stretch',
    height: 60,
    justifyContent: 'flex-end',
    padding: 4,
    borderRadius: radius.small,
  },
  knob: { height: 26, borderRadius: 7 },
  corners: { borderRadius: 7 },
});
