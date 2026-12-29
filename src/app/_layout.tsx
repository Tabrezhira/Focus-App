// Frame around every screen.
import { NavigationBar } from 'expo-navigation-bar';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { usePermissions } from '@/features/allow-access/use-permissions';
import { allOn } from '@/lib/rules/setup';
import { useIsDark, useThemeColors, useThemeOnAndroid } from '@/theme/use-theme-colors';

/** Root layout. Screens draw their own titles. */
export default function RootLayout() {
  const colors = useThemeColors();
  const barStyle = useIsDark() ? 'light' : 'dark';
  useThemeOnAndroid();
  const ready = allOn(usePermissions());
  return (
    <SafeAreaProvider>
      {/* The color of the icons in both phone bars, so the opposite of the page. */}
      <StatusBar style={barStyle} />
      <NavigationBar style={barStyle} />
      <Stack
        screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}
      >
        <Stack.Screen name="index" />
        <Stack.Screen name="allow-access" />
        {/* If a phone setting is turned off, these close and the app starts again at index. */}
        <Stack.Protected guard={ready}>
          <Stack.Screen name="focus" />
          <Stack.Screen name="suitcase" />
        </Stack.Protected>
      </Stack>
    </SafeAreaProvider>
  );
}
