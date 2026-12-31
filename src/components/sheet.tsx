// A panel that slides up from the bottom while the page behind it gets darker.
import { useEffect, type ReactNode } from 'react';
import { Animated, KeyboardAvoidingView, Modal, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useLessMotion } from '@/lib/use-accessibility';
import { useMotion } from '@/lib/use-motion';
import { sheetClosed } from '@/lib/use-tap-guard';
import { radius } from '@/theme/tokens';
import { useThemeColors } from '@/theme/use-theme-colors';
import { AppText } from './app-text';
import { Fade } from './fade';

/** How far below its place the panel starts. Short, so a button is almost in place for a quick tap. */
const START_BELOW = 24;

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

/** Its own part, so it slides each time the sheet opens. */
function Panel({
  title,
  detail,
  tall,
  children,
}: Pick<SheetProps, 'title' | 'detail' | 'tall' | 'children'>) {
  const colors = useThemeColors();
  const insets = useSafeAreaInsets();
  const translateY = useMotion(0, { from: START_BELOW, speed: 'page' });
  return (
    <Animated.View
      style={[
        styles.panel,
        tall ? styles.tall : null,
        {
          backgroundColor: colors.background,
          paddingBottom: insets.bottom + 16,
          transform: [{ translateY }],
        },
      ]}
    >
      {/* Another title is another question, in the same place. */}
      <Fade change={title} style={tall ? styles.tallContent : styles.content}>
        <View style={styles.header}>
          <AppText accessibilityRole="header" style={styles.title} variant="title">
            {title}
          </AppText>
          {detail ? <AppText variant="label">{detail}</AppText> : null}
        </View>
        {children}
      </Fade>
    </Animated.View>
  );
}

/** A bottom sheet. Closes with the back button or a tap outside it. */
export function Sheet({ title, detail, visible, onClose, tall = false, children }: SheetProps) {
  const lessMotion = useLessMotion();
  useEffect(() => (visible ? sheetClosed : undefined), [visible]);
  return (
    <Modal
      animationType={lessMotion ? 'none' : 'fade'}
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
        <Panel detail={detail} tall={tall} title={title}>
          {children}
        </Panel>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, justifyContent: 'flex-end' },
  outside: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(0, 0, 0, 0.55)' },
  panel: {
    paddingHorizontal: 20,
    paddingTop: 20,
    borderTopLeftRadius: radius.sheetTop,
    borderTopRightRadius: radius.sheetTop,
  },
  tall: { height: '85%', flexShrink: 1 },
  content: { gap: 12 },
  tallContent: { flex: 1, gap: 12 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  title: { flex: 1 },
});
