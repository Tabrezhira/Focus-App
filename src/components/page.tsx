// The frame of a page: background, safe edges, scrolling and buttons that stay at the bottom.
import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useThemeColors } from '@/theme/use-theme-colors';

/** A page. The footer stays in view while the rest scrolls. */
export function Page({ children, footer }: { children: ReactNode; footer?: ReactNode }) {
  const colors = useThemeColors();
  return (
    <SafeAreaView style={[styles.page, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.content}>{children}</ScrollView>
      {footer ? <View style={styles.footer}>{footer}</View> : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  content: { flexGrow: 1, padding: 24, gap: 12 },
  footer: { paddingHorizontal: 24, paddingVertical: 12, gap: 8 },
});
