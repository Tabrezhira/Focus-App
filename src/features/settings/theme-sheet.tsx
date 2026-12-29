// Chooses Light, Dark or the phone's own theme.
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Icon } from '@/components/icon';
import { Sheet } from '@/components/sheet';
import type { ThemeChoice } from '@/lib/api/settings-store';
import { TOUCH_SIZE } from '@/theme/tokens';
import { chooseTheme, useThemeColors } from '@/theme/use-theme-colors';

/** The names shown for each theme. */
export const themeNames: Record<ThemeChoice, string> = {
  light: 'Light',
  dark: 'Dark',
  system: 'System',
};

interface ThemeSheetProps {
  chosen: ThemeChoice;
  visible: boolean;
  onClose: () => void;
}

/** The change is used and saved at once. */
export function ThemeSheet({ chosen, visible, onClose }: ThemeSheetProps) {
  const colors = useThemeColors();
  return (
    <Sheet onClose={onClose} title="Theme" visible={visible}>
      <View accessibilityRole="radiogroup">
        {(['light', 'dark', 'system'] as const).map((theme) => (
          <Pressable
            accessibilityLabel={
              theme === 'system' ? 'System, same as your phone' : themeNames[theme]
            }
            accessibilityRole="radio"
            accessibilityState={{ checked: theme === chosen }}
            key={theme}
            onPress={() => {
              chooseTheme(theme);
              onClose();
            }}
            style={styles.row}
          >
            <View style={styles.fill}>
              <AppText variant="strong">{themeNames[theme]}</AppText>
              {theme === 'system' ? <AppText muted>Same as your phone</AppText> : null}
            </View>
            {theme === chosen ? <Icon color={colors.text} name="tick" /> : null}
          </Pressable>
        ))}
      </View>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  row: { minHeight: TOUCH_SIZE + 8, flexDirection: 'row', alignItems: 'center', gap: 12 },
  fill: { flex: 1 },
});
