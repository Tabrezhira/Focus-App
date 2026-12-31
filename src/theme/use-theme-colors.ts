// The app's theme: light, dark, or the same as the phone.
import { createContext, use, useEffect, useSyncExternalStore } from 'react';
import { Appearance, useColorScheme } from 'react-native';

import { getSettings } from '@/lib/api/settings';
import type { ThemeChoice } from '@/lib/api/settings-store';
import { colors, type ThemeColors } from './tokens';

let chosen: ThemeChoice | undefined;
const listeners = new Set<() => void>();

const currentChoice = (): ThemeChoice => (chosen ??= getSettings().theme());

function listen(onChange: () => void) {
  listeners.add(onChange);
  return () => listeners.delete(onChange);
}

/** Passes the theme on to the parts Android draws, such as the keyboard and phone dialogs. */
function tellAndroid(): void {
  const theme = currentChoice();
  Appearance.setColorScheme(theme === 'system' ? 'auto' : theme);
}

/** Set to true around the pages during and after a lock, which are black in both themes. */
export const AlwaysBlack = createContext(false);

/** True when the dark theme is in use. */
export function useIsDark(): boolean {
  const theme = useThemeChoice();
  const phone = useColorScheme();
  return (theme === 'system' ? phone : theme) === 'dark';
}

/** The theme that was chosen, for Settings. */
export function useThemeChoice(): ThemeChoice {
  return useSyncExternalStore(listen, currentChoice);
}

/** Returns the colors for the theme in use. */
export function useThemeColors(): ThemeColors {
  const isDark = useIsDark();
  if (use(AlwaysBlack)) return colors.black;
  return isDark ? colors.dark : colors.light;
}

/** Keeps Android's own parts in the app's theme. Used once, in the root layout. */
export function useThemeOnAndroid(): void {
  // On every start of the screen, because Android forgets it when it rebuilds the screen.
  useEffect(tellAndroid, []);
}

/** Changes the theme and remembers it. */
export function chooseTheme(theme: ThemeChoice): void {
  getSettings().saveTheme(theme);
  chosen = theme;
  tellAndroid();
  listeners.forEach((onChange) => onChange());
}
