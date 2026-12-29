// Expo settings for the two versions of the app: Focus App Test and Focus App.
import type { ExpoConfig } from 'expo/config';

const isDaily = process.env.APP_VARIANT === 'daily';

const config: ExpoConfig = {
  name: isDaily ? 'Focus App' : 'Focus App Test',
  slug: 'focus-app',
  version: '0.1.0',
  orientation: 'portrait',
  icon: './assets/images/icon.png',
  scheme: isDaily ? 'focusapp' : 'focusapp-test',
  userInterfaceStyle: 'automatic',
  platforms: ['android'],
  android: {
    // Separate IDs let both versions sit side by side with separate data.
    package: isDaily ? 'app.focus.personal' : 'app.focus.personal.test',
    versionCode: 1,
    // Keeps focus history out of Google's cloud backup.
    allowBackup: false,
    // The test version keeps internet access because the dev server needs it.
    blockedPermissions: isDaily ? ['android.permission.INTERNET'] : [],
    adaptiveIcon: {
      backgroundColor: '#121212',
      foregroundImage: './assets/images/adaptive-foreground.png',
      monochromeImage: './assets/images/adaptive-monochrome.png',
    },
  },
  plugins: [
    'expo-router',
    [
      'expo-splash-screen',
      {
        backgroundColor: '#121212',
        image: './assets/images/adaptive-foreground.png',
        imageWidth: 200,
      },
    ],
  ],
  experiments: { typedRoutes: true, reactCompiler: true },
  extra: { isTestVersion: !isDaily },
};

export default config;
