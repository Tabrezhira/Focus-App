// A bordered surface that groups things.
import { StyleSheet, View, type ViewProps } from 'react-native';

import { radius } from '@/theme/tokens';
import { useThemeColors } from '@/theme/use-theme-colors';

interface CardProps extends ViewProps {
  /** solid holds content, quiet holds a note, empty is a free space. */
  kind?: 'solid' | 'quiet' | 'empty';
}

/** A card. Its children sit in a row. */
export function Card({ kind = 'solid', style, ...rest }: CardProps) {
  const colors = useThemeColors();
  const backgroundColor = { solid: colors.card, quiet: colors.cardAlt, empty: 'transparent' }[kind];
  return (
    <View
      {...rest}
      style={[
        styles.card,
        { backgroundColor, borderColor: kind === 'empty' ? colors.dialTick : colors.border },
        kind === 'empty' ? styles.empty : null,
        style,
      ]}
    />
  );
}

const styles = StyleSheet.create({
  card: {
    minHeight: 64,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: radius.card,
    borderWidth: 1,
  },
  empty: { borderStyle: 'dashed', justifyContent: 'center' },
});
