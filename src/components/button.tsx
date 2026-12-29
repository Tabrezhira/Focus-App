// The app's button. It sinks a little when pressed, like a key on a device.
import { Pressable, StyleSheet } from 'react-native';

import { fonts, radius, textSizes, TOUCH_SIZE } from '@/theme/tokens';
import { useThemeColors } from '@/theme/use-theme-colors';
import { AppText } from './app-text';

interface ButtonProps {
  label: string;
  onPress: () => void;
  /** main is the one orange action on a page, dark ends a task, plain is for the rest. */
  kind?: 'main' | 'dark' | 'plain';
  /** Small buttons sit inside a row. */
  small?: boolean;
  disabled?: boolean;
  /** Read aloud in place of the label, for example "Remove Maps". */
  accessibilityLabel?: string;
}

/** A button with a text label. */
export function Button(props: ButtonProps) {
  const {
    label,
    onPress,
    kind = 'plain',
    small = false,
    disabled = false,
    accessibilityLabel = label,
  } = props;
  const colors = useThemeColors();
  const look = {
    main: { back: colors.accent, front: colors.onAccent, border: colors.accent },
    dark: { back: colors.text, front: colors.background, border: colors.text },
    plain: { back: colors.card, front: colors.text, border: colors.border },
    off: { back: colors.cardAlt, front: colors.textMuted, border: colors.border },
  }[disabled ? 'off' : kind];
  return (
    <Pressable
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        small ? styles.small : styles.large,
        { backgroundColor: look.back, borderColor: look.border },
        pressed ? styles.pressed : null,
      ]}
    >
      <AppText
        // Several small buttons share one row, so their text can't grow without end.
        maxFontSizeMultiplier={small ? 1.5 : undefined}
        style={[small ? styles.smallText : styles.largeText, { color: look.front }]}
      >
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: TOUCH_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.button,
    borderWidth: 1,
  },
  large: { minHeight: 54, paddingHorizontal: 20, paddingVertical: 12 },
  small: { paddingHorizontal: 8, paddingVertical: 8 },
  pressed: { transform: [{ scale: 0.97 }, { translateY: 1 }] },
  largeText: {
    fontFamily: fonts.mono,
    fontSize: textSizes.body,
    fontWeight: '700',
    textAlign: 'center',
  },
  smallText: { fontWeight: '600' },
});
