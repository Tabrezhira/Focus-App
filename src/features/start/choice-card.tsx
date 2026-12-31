// A card for choosing something with one tap. The chosen one is filled.
import { Pressable, StyleSheet } from 'react-native';

import { AppText } from '@/components/app-text';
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
  const color = isChosen ? colors.background : colors.text;
  const line = { adjustsFontSizeToFit: true, maxFontSizeMultiplier: 1.3, numberOfLines: 1 };
  return (
    <Pressable
      accessibilityLabel={spoken}
      accessibilityRole="button"
      accessibilityState={{ selected: isChosen }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        { backgroundColor: isChosen ? colors.text : colors.card },
        pressed ? styles.pressed : null,
      ]}
    >
      {title ? (
        <AppText {...line} style={[styles.title, { color }]}>
          {title}
        </AppText>
      ) : null}
      <AppText {...line} style={[styles.big, { color }]}>
        {big}
      </AppText>
      <AppText {...line} style={[styles.small, { color }]}>
        {small}
      </AppText>
    </Pressable>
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
  pressed: { transform: [{ scale: 0.97 }] },
  title: { fontWeight: '600', textAlign: 'center' },
  big: { fontSize: 26, fontWeight: '600', textAlign: 'center' },
  small: { fontSize: 12, textAlign: 'center' },
});
