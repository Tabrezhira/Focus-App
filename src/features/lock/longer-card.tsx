// The +15 button. The first tap asks, the second one makes the lock longer.
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { longerButton, SECOND_TAP_MS, SLOW_SECOND_TAP_MS, TIMES } from '@/lib/rules/longer';
import { useScreenReader } from '@/lib/use-accessibility';
import { radius } from '@/theme/tokens';
import { useThemeColors } from '@/theme/use-theme-colors';

/** A square for each time, filled once used. */
export function LongerCard({ added, onLonger }: { added: number; onLonger: () => void }) {
  const colors = useThemeColors();
  const wait = useScreenReader() ? SLOW_SECOND_TAP_MS : SECOND_TAP_MS;
  const [isAsking, setIsAsking] = useState(false);
  const { used, isOff, text, spoken } = longerButton(added, isAsking);

  useEffect(() => {
    if (!isAsking) return;
    const timer = setTimeout(() => setIsAsking(false), wait);
    return () => clearTimeout(timer);
  }, [isAsking, wait]);

  function tap() {
    setIsAsking(!isAsking);
    if (isAsking) onLonger();
  }

  const front = isAsking ? colors.onAccent : isOff ? colors.textMuted : colors.text;
  return (
    <Pressable
      accessibilityLabel={spoken}
      accessibilityLiveRegion="polite"
      accessibilityRole="button"
      accessibilityState={{ disabled: isOff }}
      disabled={isOff}
      onPress={tap}
      style={[styles.card, { backgroundColor: isAsking ? colors.accent : colors.card }]}
    >
      <AppText maxFontSizeMultiplier={1.3} style={[styles.big, { color: front }]}>
        +15
      </AppText>
      <AppText maxFontSizeMultiplier={1.3} style={{ color: front }}>
        {text}
      </AppText>
      <View style={styles.squares}>
        {Array.from({ length: TIMES }, (_, i) => (
          <View
            key={i}
            style={[
              styles.square,
              {
                borderColor: isAsking
                  ? colors.onAccent
                  : i < used
                    ? colors.accent
                    : colors.textMuted,
                backgroundColor:
                  i < used ? (isAsking ? colors.onAccent : colors.accent) : 'transparent',
              },
            ]}
          />
        ))}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    borderRadius: radius.card,
  },
  big: { fontSize: 30, fontWeight: '700' },
  squares: { flexDirection: 'row', gap: 5, marginTop: 8 },
  square: { width: 14, height: 14, borderWidth: 1.5 },
});
