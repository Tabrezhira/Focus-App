// Colors, sizes and spacing from ui-theme/theme.json, the single source for the app's look.
import theme from '../../ui-theme/theme.json';

/** Colors for the light and dark themes, and for the pages during and after a lock. */
export const colors = { light: theme.light, dark: theme.dark, black: theme.black };

/** One theme's colors. */
export type ThemeColors = typeof theme.light;

/** Corner sizes. */
export const radius = theme.radius;

/** Text sizes. */
export const textSizes = theme.textSizes;

/** Font names, as linked in app.config.ts. */
export const fonts = { text: theme.fonts.text, mono: theme.fonts.numbersAndLabels };

/** Smallest size of anything that can be tapped. */
export const TOUCH_SIZE = 48;
