// The 7 buttons that choose the days a routine starts.
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { dayName, WEEK_DAYS } from '@/lib/rules/routines';
import { radius, TOUCH_SIZE } from '@/theme/tokens';
import { useThemeColors } from '@/theme/use-theme-colors';

interface DayButtonsProps {
  days: number[];
  onChange: (days: number[]) => void;
}

/** Monday to Sunday, in one row. A chosen day is filled, with a thicker frame. */
export function DayButtons({ days, onChange }: DayButtonsProps) {
  const colors = useThemeColors();
  return (
    <View style={styles.row}>
      {WEEK_DAYS.map((day) => {
        const isChosen = days.includes(day);
        const others = days.filter((other) => other !== day);
        return (
          <Pressable
            accessibilityLabel={dayName(day)}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: isChosen }}
            key={day}
            onPress={() => onChange(isChosen ? others : [...others, day])}
            style={[
              styles.day,
              isChosen
                ? { backgroundColor: colors.text, borderColor: colors.text }
                : { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <AppText
              maxFontSizeMultiplier={1.5}
              style={{ color: isChosen ? colors.background : colors.textMuted }}
              variant="label"
            >
              {dayName(day).charAt(0)}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 4 },
  day: {
    flex: 1,
    minHeight: TOUCH_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.button,
    borderWidth: 1,
  },
});
