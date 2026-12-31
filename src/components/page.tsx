// The frame of a page: background, safe edges, scrolling and buttons that stay at the bottom.
import type { ReactNode } from 'react';
import { KeyboardAvoidingView, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useThemeColors } from '@/theme/use-theme-colors';

interface PageProps {
  children: ReactNode;
  /** Buttons that stay in view while the rest scrolls. */
  footer?: ReactNode;
  /** The bottom bar, from edge to edge. */
  bar?: ReactNode;
}

/** A page that scrolls, with room for buttons and the bottom bar. */
export function Page({ children, footer, bar }: PageProps) {
  const colors = useThemeColors();
  return (
    <SafeAreaView style={[styles.page, { backgroundColor: colors.background }]}>
      {/* Android doesn't make room for the keyboard by itself, so it would cover what is being typed. */}
      <KeyboardAvoidingView behavior="padding" style={styles.page}>
        {/* While the keyboard is open, the first tap on a button already counts. */}
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          {children}
        </ScrollView>
        {footer ? <View style={styles.footer}>{footer}</View> : null}
        {bar}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  content: { flexGrow: 1, paddingHorizontal: 16, paddingVertical: 12, gap: 12 },
  footer: { paddingHorizontal: 16, paddingBottom: 12, gap: 8 },
});
