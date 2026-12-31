// A card for choosing something with one tap. The chosen one is filled.
import { StyleSheet } from 'react-native';

import { Fill, FillText } from '@/components/fill';
import { Press } from '@/components/press';
import { radius } from '@/theme/tokens';
import { useThemeColors } from '@/theme/use-theme-colors';

interface ChoiceCardProps {
  isChosen: boolean;
  /** What a screen reader says. */
  spoken: string;
  /** Above the big text. */
  title?: string;
  big: string;
  small: string;
  onPress: () => void;
}

/** Fills the space it gets. */
export function ChoiceCard({ isChosen, spoken, title, big, small, onPress }: ChoiceCardProps) {
  const colors = useThemeColors();
  const line = {
    isOn: isChosen,
    colors: [colors.text, colors.background] as [string, string],
    adjustsFontSizeToFit: true,
    maxFontSizeMultiplier: 1.3,
    numberOfLines: 1,
  };
  return (
    <Press
      accessibilityLabel={spoken}
      accessibilityRole="button"
      accessibilityState={{ selected: isChosen }}
      onPress={onPress}
      style={[styles.card, { backgroundColor: colors.card }]}
    >
      <Fill color={colors.text} isOn={isChosen} style={styles.corners} />
      {title ? (
        <FillText {...line} style={styles.title}>
          {title}
        </FillText>
      ) : null}
      <FillText {...line} style={styles.big}>
        {big}
      </FillText>
      <FillText {...line} style={styles.small}>
        {small}
      </FillText>
    </Press>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    minHeight: 88,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
    paddingVertical: 10,
    borderRadius: radius.card,
  },
  corners: { borderRadius: radius.card },
  title: { fontWeight: '600', textAlign: 'center' },
  big: { fontSize: 26, fontWeight: '600', textAlign: 'center' },
  small: { fontSize: 12, textAlign: 'center' },
});
