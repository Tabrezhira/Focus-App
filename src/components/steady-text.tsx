// Text that changes but always takes the same space, so nothing around it moves.
import { StyleSheet, View } from 'react-native';

import { AppText, type AppTextProps } from './app-text';

interface SteadyTextProps extends AppTextProps {
  children: string;
  /** The longest texts that can be here. The highest one decides the space, at any text size. */
  longest: string[];
}

/** The texts lie on top of each other, and only the real one can be seen or heard. */
export function SteadyText({ children, longest, ...rest }: SteadyTextProps) {
  return (
    <View style={styles.row}>
      <AppText {...rest} style={[rest.style, styles.text]}>
        {children}
      </AppText>
      {longest.map((text) => (
        <AppText
          accessible={false}
          importantForAccessibility="no-hide-descendants"
          key={text}
          style={[rest.style, styles.text, styles.unseen]}
          variant={rest.variant}
        >
          {text}
        </AppText>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  // A row is as high as its highest part. Each part is as wide as the row and goes back to its start.
  row: { flexDirection: 'row', overflow: 'hidden' },
  text: { width: '100%', flexShrink: 0, marginRight: '-100%' },
  unseen: { opacity: 0 },
});
