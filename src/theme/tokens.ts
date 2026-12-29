// Colors, sizes and spacing from ui-theme/theme.json, the single source for the app's look.
import theme from '../../ui-theme/theme.json';

/** Colors for the light and dark themes. */
export const colors = { light: theme.light, dark: theme.dark };

/** One theme's colors. */
export type ThemeColors = typeof theme.light;

/** Corner sizes. */
export const radius = theme.radius;

/** Text sizes. */
export const textSizes = theme.textSizes;
