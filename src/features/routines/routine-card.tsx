// One routine in the list: its name, times, days and switch.
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Card } from '@/components/card';
import { Switch } from '@/components/switch';
import type { Routine } from '@/lib/api/routine-store';
import { dayName, daysText, timesText, WEEK_DAYS } from '@/lib/rules/routines';
import { radius, TOUCH_SIZE } from '@/theme/tokens';
import { useThemeColors } from '@/theme/use-theme-colors';

interface RoutineCardProps {
  routine: Routine;
  /** Why it could not be switched on. */
  problem: string | null;
  onOpen: () => void;
  onSwitch: (isActive: boolean) => void;
}

/** The left part opens the routine, the switch turns it on or off. */
export function RoutineCard({ routine, problem, onOpen, onSwitch }: RoutineCardProps) {
  const colors = useThemeColors();
  const { name, days, isActive } = routine;
  return (
    <Card style={styles.card}>
      <View style={styles.row}>
        <Pressable
          accessibilityHint="Opens it to change or delete"
          accessibilityLabel={`${name}, ${timesText(routine)}, ${daysText(days)}`}
          accessibilityRole="button"
          onPress={onOpen}
          style={({ pressed }) => [styles.open, pressed ? styles.pressed : null]}
        >
          <AppText muted={!isActive} variant="strong">
            {name}
          </AppText>
          <AppText muted variant="label">
            {timesText(routine)}
          </AppText>
          <View style={styles.days}>
            {WEEK_DAYS.map((day) => {
              const isChosen = days.includes(day);
              return (
                <View
                  key={day}
                  style={[
                    styles.day,
                    // A frame marks the chosen days, so it doesn't depend on color.
                    isChosen
                      ? { backgroundColor: colors.cardAlt, borderColor: colors.textMuted }
                      : styles.dayOff,
                  ]}
                >
                  <AppText
                    maxFontSizeMultiplier={1.3}
                    muted={!isChosen || !isActive}
                    variant="label"
                  >
                    {dayName(day).charAt(0)}
                  </AppText>
                </View>
              );
            })}
          </View>
        </Pressable>
        <Pressable
          accessibilityLabel={name}
          accessibilityRole="switch"
          accessibilityState={{ checked: isActive }}
          onPress={() => onSwitch(!isActive)}
          style={styles.switch}
        >
          <Switch isOn={isActive} />
        </Pressable>
      </View>
      {problem ? <AppText accessibilityLiveRegion="polite">{problem}</AppText> : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'column', alignItems: 'stretch', paddingVertical: 12 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  open: { flex: 1, gap: 4 },
  pressed: { opacity: 0.6 },
  days: { flexDirection: 'row', flexWrap: 'wrap', gap: 3, marginTop: 4 },
  day: {
    minWidth: 24,
    minHeight: 24,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.small,
    borderWidth: 1,
  },
  dayOff: { borderColor: 'transparent' },
  switch: { minWidth: TOUCH_SIZE, minHeight: TOUCH_SIZE, justifyContent: 'center' },
});
