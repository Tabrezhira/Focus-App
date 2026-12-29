// The title at the top of a page, with a back arrow when there is a page to go back to.
import { useCanGoBack, useRouter } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { TOUCH_SIZE } from '@/theme/tokens';
import { useThemeColors } from '@/theme/use-theme-colors';
import { AppText } from './app-text';

/** A page title. The detail, for example 2/4, is at the right. */
export function PageTitle({ title, detail }: { title: string; detail?: string }) {
  const router = useRouter();
  const canGoBack = useCanGoBack();
  const colors = useThemeColors();
  return (
    <View style={styles.row}>
      {canGoBack ? (
        <Pressable
          accessibilityLabel="Back"
          accessibilityRole="button"
          onPress={() => router.back()}
          style={styles.back}
        >
          <View style={[styles.arrow, { borderColor: colors.text }]} />
        </Pressable>
      ) : null}
      <AppText accessibilityRole="header" style={styles.title} variant="title">
        {title}
      </AppText>
      {detail ? <AppText variant="label">{detail}</AppText> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { minHeight: TOUCH_SIZE, flexDirection: 'row', alignItems: 'center' },
  back: { width: TOUCH_SIZE, height: TOUCH_SIZE, justifyContent: 'center', marginLeft: -4 },
  arrow: {
    width: 12,
    height: 12,
    marginLeft: 6,
    borderLeftWidth: 2,
    borderBottomWidth: 2,
    transform: [{ rotate: '45deg' }],
  },
  title: { flex: 1 },
});
