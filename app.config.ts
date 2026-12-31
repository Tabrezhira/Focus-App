// Expo settings for the two versions of the app: Focus App Test and Focus App.
import type { ExpoConfig } from 'expo/config';

const isDaily = process.env.APP_VARIANT === 'daily';

const fontFamily = (name: string, folder: string, weights: Record<number, string>) => ({
  fontFamily: name,
  fontDefinitions: Object.entries(weights).map(([weight, style]) => ({
    path: `./node_modules/@expo-google-fonts/${folder}/${weight}${style}/${name.replace(' ', '')}_${weight}${style}.ttf`,
    weight: Number(weight),
  })),
});

const config: ExpoConfig = {
  name: isDaily ? 'Focus App' : 'Focus App Test',
  slug: 'focus-app',
  version: '0.5.0',
  orientation: 'portrait',
  icon: './assets/images/icon.png',
  scheme: isDaily ? 'focusapp' : 'focusapp-test',
  userInterfaceStyle: 'automatic',
  platforms: ['android'],
  android: {
    // Separate IDs let both versions sit side by side with separate data.
    package: isDaily ? 'app.focus.personal' : 'app.focus.personal.test',
    versionCode: 5,
    // Keeps focus history out of Google's cloud backup.
    allowBackup: false,
    // The light vibration while choosing a length.
    permissions: ['android.permission.VIBRATE'],
    // Expo adds storage access by default. The test version keeps internet for the dev server.
    blockedPermissions: [
      'android.permission.READ_EXTERNAL_STORAGE',
      'android.permission.WRITE_EXTERNAL_STORAGE',
      ...(isDaily ? ['android.permission.INTERNET'] : []),
    ],
    adaptiveIcon: {
      backgroundColor: '#121212',
      foregroundImage: './assets/images/adaptive-foreground.png',
      monochromeImage: './assets/images/adaptive-monochrome.png',
    },
  },
  plugins: [
    'expo-router',
    // Lets the page show behind the phone's buttons, so they match the theme.
    ['expo-navigation-bar', { enforceContrast: false }],
    // Android 10 is the oldest version the lock module supports.
    ['expo-build-properties', { android: { minSdkVersion: 29 } }],
    // The clicks while choosing a length. Never the microphone or sound in the background.
    [
      'expo-audio',
      { microphonePermission: false, recordAudioAndroid: false, enableBackgroundPlayback: false },
    ],
    // Built into the app, so text never waits for a font and nothing is downloaded.
    [
      'expo-font',
      {
        android: {
          fonts: [
            fontFamily('Space Grotesk', 'space-grotesk', {
              400: 'Regular',
              600: 'SemiBold',
              700: 'Bold',
            }),
            fontFamily('JetBrains Mono', 'jetbrains-mono', { 700: 'Bold' }),
          ],
        },
      },
    ],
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
