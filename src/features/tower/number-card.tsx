// A small card with one number, for example the streak.
import { StyleSheet } from 'react-native';

import { AppText } from '@/components/app-text';
import { Card } from '@/components/card';
import type { NumberText } from '@/lib/rules/tower';
import { fonts } from '@/theme/tokens';

/** A label, a number and its unit. A screen reader reads them as one. */
export function NumberCard({ label, number }: { label: string; number: NumberText }) {
  const { value, unit } = number;
  return (
    <Card accessibilityLabel={`${label}: ${value} ${unit}`} accessible style={styles.card}>
      <AppText
        adjustsFontSizeToFit
        maxFontSizeMultiplier={1.3}
        muted
        numberOfLines={1}
        variant="label"
      >
        {label}
      </AppText>
      {/* A large number, for example 1234.5, gets smaller instead of being cut off. So does the label. */}
      <AppText
        adjustsFontSizeToFit
        maxFontSizeMultiplier={1.3}
        minimumFontScale={0.6}
        numberOfLines={1}
        style={styles.value}
      >
        {value}
      </AppText>
      <AppText maxFontSizeMultiplier={1.3} muted variant="label">
        {unit}
      </AppText>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    flexDirection: 'column',
    alignItems: 'flex-start',
    gap: 2,
    paddingHorizontal: 12,
    paddingVertical: 12,
  },
  value: { fontFamily: fonts.mono, fontSize: 24, fontWeight: '700' },
});
