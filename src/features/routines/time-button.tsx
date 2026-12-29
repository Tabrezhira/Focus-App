// Shows a time. Tapping it opens Android's own clock window.
import { Keyboard, Pressable, StyleSheet } from 'react-native';

import { AppText } from '@/components/app-text';
import { pickTime } from '@/lib/api/lock';
import { fonts, radius } from '@/theme/tokens';
import { useThemeColors } from '@/theme/use-theme-colors';

interface TimeButtonProps {
  label: string;
  /** Local time, for example 09:00. */
  time: string;
  onChange: (time: string) => void;
}

/** A start or end time. */
export function TimeButton({ label, time, onChange }: TimeButtonProps) {
  const colors = useThemeColors();

  async function choose() {
    // Otherwise the keyboard comes back when the clock closes, and covers the times.
    Keyboard.dismiss();
    // Without a clock window, for example while the app closes, the time just stays.
    const chosen = await pickTime(label, time).catch(() => null);
    if (chosen) onChange(chosen);
  }

  return (
    <Pressable
      accessibilityHint="Opens a clock"
      accessibilityLabel={`${label}, ${time}`}
      accessibilityRole="button"
      onPress={() => void choose()}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: colors.card, borderColor: colors.border },
        pressed ? styles.pressed : null,
      ]}
    >
      <AppText muted>{label}</AppText>
      <AppText maxFontSizeMultiplier={1.5} style={styles.time}>
        {time}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    flexGrow: 1,
    flexBasis: 130,
    gap: 2,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: radius.button,
    borderWidth: 1,
  },
  pressed: { transform: [{ scale: 0.98 }] },
  time: { fontFamily: fonts.mono, fontSize: 24, fontWeight: '700' },
});
