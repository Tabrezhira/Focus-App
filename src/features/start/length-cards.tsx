// The 4 cards for choosing a length with one tap.
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { cardFor, PRESETS, shortText, spokenLength, type LengthCard } from '@/lib/rules/length';
import { radius } from '@/theme/tokens';
import { useThemeColors } from '@/theme/use-theme-colors';

interface LengthCardsProps {
  minutes: number;
  onChoose: (minutes: number) => void;
  onCustom: () => void;
}

/** 15 minutes, 45 minutes, 3 hours and Custom. The chosen one is filled. */
export function LengthCards({ minutes, onChoose, onCustom }: LengthCardsProps) {
  const colors = useThemeColors();
  const chosen = cardFor(minutes);

  function card(id: LengthCard, big: string, small: string, spoken: string, onPress: () => void) {
    const isChosen = id === chosen;
    const color = isChosen ? colors.background : colors.text;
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
        <AppText
          adjustsFontSizeToFit
          maxFontSizeMultiplier={1.3}
          numberOfLines={1}
          style={[styles.big, { color }]}
        >
          {big}
        </AppText>
        <AppText maxFontSizeMultiplier={1.3} style={[styles.small, { color }]}>
          {small}
        </AppText>
      </Pressable>
    );
  }

  const preset = (length: (typeof PRESETS)[number]) =>
    length < 60
      ? card(length, String(length), 'Minutes', spokenLength(length), () => onChoose(length))
      : card(length, String(length / 60), 'Hours', spokenLength(length), () => onChoose(length));
  return (
    <View style={styles.all}>
      <View style={[styles.row, styles.first]}>
        {preset(PRESETS[0])}
        {preset(PRESETS[1])}
      </View>
      <View style={[styles.row, styles.second]}>
        {preset(PRESETS[2])}
        {chosen === 'custom'
          ? card(
              'custom',
              shortText(minutes),
              'Custom',
              `Custom length, now ${spokenLength(minutes)}`,
              onCustom,
            )
          : card('custom', 'Custom', 'Up to 12 hours', 'Custom length, up to 12 hours', onCustom)}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  all: { flex: 1, gap: 8 },
  row: { flexDirection: 'row', gap: 8 },
  first: { flexGrow: 2 },
  second: { flexGrow: 3 },
  card: {
    flex: 1,
    minHeight: 88,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
    paddingVertical: 10,
    borderRadius: radius.card,
  },
  pressed: { transform: [{ scale: 0.97 }] },
  big: { fontSize: 26, fontWeight: '600', textAlign: 'center' },
  small: { fontSize: 12, textAlign: 'center' },
});
