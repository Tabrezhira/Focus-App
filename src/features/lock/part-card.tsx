// Which part of a Pomodoro is going on, in the place of the +15 button.
import { StyleSheet } from 'react-native';

import { AppText } from '@/components/app-text';
import { Card } from '@/components/card';
import { PartSquares } from '@/components/part-squares';
import { partText } from '@/lib/rules/pomodoro';

interface PartCardProps {
  part: { isBreak: boolean; cycle: number };
  cycles: number;
}

/** One square for each focus part, orange once it has begun. */
export function PartCard({ part, cycles }: PartCardProps) {
  const { title, text } = partText(part, cycles);
  return (
    <Card accessibilityLabel={`${title}, ${text}`} accessible style={styles.card}>
      <AppText maxFontSizeMultiplier={1.3} variant="strong">
        {title}
      </AppText>
      <AppText maxFontSizeMultiplier={1.3} muted style={styles.text}>
        {text}
      </AppText>
      <PartSquares parts={Array.from({ length: cycles }, (_, i) => i < part.cycle)} size={12} />
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    flexDirection: 'column',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 8,
  },
  text: { fontSize: 12, textAlign: 'center' },
});
