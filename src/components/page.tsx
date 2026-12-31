// The frame of a page: background, safe edges, scrolling and buttons that stay at the bottom.
import type { ReactNode } from 'react';
import { KeyboardAvoidingView, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useThemeColors } from '@/theme/use-theme-colors';

interface PageProps {
  children: ReactNode;
  /** Buttons that stay in view while the rest scrolls. */
  footer?: ReactNode;
  /** The bottom bar, from edge to edge. */
  bar?: ReactNode;
  /** Without a color of its own, for the main pages that slide over each other. */
  isClear?: boolean;
}

/** A page that scrolls, with room for buttons and the bottom bar. */
export function Page({ children, footer, bar, isClear = false }: PageProps) {
  const colors = useThemeColors();
  // Known before the page is drawn. Android's own safe view would first draw it in the wrong place.
  const { top, right, bottom, left } = useSafeAreaInsets();
  const edges = { paddingTop: top, paddingRight: right, paddingBottom: bottom, paddingLeft: left };
  return (
    <View style={[styles.page, edges, isClear ? null : { backgroundColor: colors.background }]}>
      {/* Android doesn't make room for the keyboard by itself, so it would cover what is being typed. */}
      <KeyboardAvoidingView behavior="padding" style={styles.page}>
        {/* While the keyboard is open, the first tap on a button already counts. */}
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          {children}
        </ScrollView>
        {footer ? <View style={styles.footer}>{footer}</View> : null}
        {bar}
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  content: { flexGrow: 1, paddingHorizontal: 16, paddingVertical: 12, gap: 12 },
  footer: { paddingHorizontal: 16, paddingBottom: 12, gap: 8 },
});
