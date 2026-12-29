// The app's theme: light, dark, or the same as the phone.
import { Appearance, useColorScheme } from 'react-native';

import { getSettings } from '@/lib/api/settings';
import type { ThemeChoice } from '@/lib/api/settings-store';
import { colors, type ThemeColors } from './tokens';

/** Returns the colors for the theme in use. */
export function useThemeColors(): ThemeColors {
  return useColorScheme() === 'dark' ? colors.dark : colors.light;
}

function show(theme: ThemeChoice): void {
  // Sets it for the whole app, so the keyboard, status bar and phone dialogs follow too.
  Appearance.setColorScheme(theme === 'system' ? 'auto' : theme);
}

/** Shows the saved theme. Called once, before the first screen. */
export function showSavedTheme(): void {
  show(getSettings().theme());
}

/** Changes the theme and remembers it. */
export function chooseTheme(theme: ThemeChoice): void {
  getSettings().saveTheme(theme);
  show(theme);
}
