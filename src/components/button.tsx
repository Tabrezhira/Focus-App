// The app's button. It sinks a little when pressed, like a key on a device.
import { StyleSheet } from 'react-native';

import { fonts, radius, textSizes, TOUCH_SIZE } from '@/theme/tokens';
import { useThemeColors } from '@/theme/use-theme-colors';
import { AppText } from './app-text';
import { Press } from './press';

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
    main: { back: colors.accent, front: colors.onAccent },
    dark: { back: colors.text, front: colors.background },
    // Small ones often sit on a card, so they need another color than the card.
    plain: { back: small ? colors.cardAlt : colors.card, front: colors.text },
    off: { back: colors.cardAlt, front: colors.textMuted },
  }[disabled ? 'off' : kind];
  return (
    <Press
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={[styles.button, small ? styles.small : styles.large, { backgroundColor: look.back }]}
    >
      <AppText
        // Several small buttons share one row, so their text can't grow without end.
        maxFontSizeMultiplier={small ? 1.5 : undefined}
        style={[small ? styles.smallText : styles.largeText, { color: look.front }]}
      >
        {label}
      </AppText>
    </Press>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: TOUCH_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.button,
  },
  large: { minHeight: 56, paddingHorizontal: 20, paddingVertical: 12 },
  small: { paddingHorizontal: 8, paddingVertical: 8 },
  largeText: {
    fontFamily: fonts.text,
    fontSize: textSizes.bodyLarge,
    fontWeight: '700',
    textAlign: 'center',
  },
  smallText: { fontWeight: '600' },
});
