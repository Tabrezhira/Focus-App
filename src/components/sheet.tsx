// A panel that slides up from the bottom, over the page.
import { useEffect, type ReactNode } from 'react';
import { KeyboardAvoidingView, Modal, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { sheetClosed } from '@/lib/use-tap-guard';
import { radius } from '@/theme/tokens';
import { useThemeColors } from '@/theme/use-theme-colors';
import { AppText } from './app-text';

interface SheetProps {
  title: string;
  /** Short text at the right of the title, for example 2/4. */
  detail?: string;
  visible: boolean;
  onClose: () => void;
  /** Uses most of the screen, for long lists. */
  tall?: boolean;
  children: ReactNode;
}

/** A bottom sheet. Closes with the back button or a tap outside it. */
export function Sheet({ title, detail, visible, onClose, tall = false, children }: SheetProps) {
  const colors = useThemeColors();
  const insets = useSafeAreaInsets();
  useEffect(() => (visible ? sheetClosed : undefined), [visible]);
  return (
    <Modal
      animationType="slide"
      navigationBarTranslucent
      onRequestClose={onClose}
      statusBarTranslucent
      transparent
      visible={visible}
    >
      <KeyboardAvoidingView behavior="padding" style={styles.fill}>
        <Pressable
          accessibilityLabel="Close"
          accessibilityRole="button"
          onPress={onClose}
          style={styles.outside}
        />
        <View
          style={[
            styles.panel,
            tall ? styles.tall : null,
            {
              backgroundColor: colors.background,
              paddingBottom: insets.bottom + 16,
            },
          ]}
        >
          <View style={styles.header}>
            <AppText accessibilityRole="header" style={styles.title} variant="title">
              {title}
            </AppText>
            {detail ? <AppText variant="label">{detail}</AppText> : null}
          </View>
          {children}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, justifyContent: 'flex-end' },
  outside: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(0, 0, 0, 0.55)' },
  panel: {
    gap: 12,
    paddingHorizontal: 20,
    paddingTop: 20,
    borderTopLeftRadius: radius.sheetTop,
    borderTopRightRadius: radius.sheetTop,
  },
  tall: { height: '85%', flexShrink: 1 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  title: { flex: 1 },
});
