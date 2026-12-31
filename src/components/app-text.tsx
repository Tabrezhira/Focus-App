// All text in the app, in the app's fonts.
import { StyleSheet, Text, type TextProps } from 'react-native';

import { fonts, textSizes } from '@/theme/tokens';
import { useThemeColors } from '@/theme/use-theme-colors';

/** What a text can be given. */
export interface AppTextProps extends TextProps {
  /** title and strong stand out, label is for small capitals and numbers. */
  variant?: 'title' | 'strong' | 'body' | 'label';
  /** Quieter color for extra information. */
  muted?: boolean;
}

/** Text in one of the app's four styles. */
export function AppText({ variant = 'body', muted = false, style, ...rest }: AppTextProps) {
  const colors = useThemeColors();
  return (
    <Text
      {...rest}
      style={[styles[variant], { color: muted ? colors.textMuted : colors.text }, style]}
    />
  );
}

const styles = StyleSheet.create({
  title: { fontFamily: fonts.text, fontSize: textSizes.title, fontWeight: '700' },
  strong: { fontFamily: fonts.text, fontSize: textSizes.bodyLarge, fontWeight: '600' },
  body: { fontFamily: fonts.text, fontSize: textSizes.body },
  label: { fontFamily: fonts.mono, fontSize: textSizes.label, fontWeight: '700' },
});
