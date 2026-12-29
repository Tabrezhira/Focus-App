// Picks the theme that matches the phone's light or dark setting.
import { useColorScheme } from 'react-native';

import { colors, type ThemeColors } from './tokens';

/** Returns the colors for the phone's current theme. */
export function useThemeColors(): ThemeColors {
  return useColorScheme() === 'dark' ? colors.dark : colors.light;
}
