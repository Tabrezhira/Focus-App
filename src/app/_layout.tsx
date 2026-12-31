// Frame around every screen.
import { NavigationBar } from 'expo-navigation-bar';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { usePermissions } from '@/features/allow-access/use-permissions';
import { useSessionState, useWatchLock } from '@/features/session/session-state';
import { allOn } from '@/lib/rules/setup';
import { useIsDark, useThemeColors, useThemeOnAndroid } from '@/theme/use-theme-colors';

/** Puts the start page below any page that is opened by a link, so the back button leads to it. */
export const unstable_settings = { anchor: 'index' };

/** Root layout. Screens draw their own titles. */
export default function RootLayout() {
  const colors = useThemeColors();
  const isDark = useIsDark();
  const { active, ended } = useSessionState();
  const ready = allOn(usePermissions());
  // The pages during and after a lock are black in both themes.
  const barStyle = isDark || active || ended ? 'light' : 'dark';
  useThemeOnAndroid();
  useWatchLock();
  return (
    <SafeAreaProvider>
      {/* The color of the icons in both phone bars, so the opposite of the page. */}
      <StatusBar style={barStyle} />
      <NavigationBar style={barStyle} />
      <Stack
        screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}
      >
        <Stack.Screen name="index" />
        {/* These close when a lock starts, a result shows or a phone setting is turned off. */}
        <Stack.Protected guard={ready && !active && !ended}>
          {/* No movement and never twice, because these are tabs and not deeper pages. */}
          <Stack.Screen dangerouslySingular name="bags" options={{ animation: 'none' }} />
          <Stack.Screen dangerouslySingular name="stats" options={{ animation: 'none' }} />
          <Stack.Screen dangerouslySingular name="routines/index" options={{ animation: 'none' }} />
          {/* Never twice, or a double tap leaves an old copy below the page. */}
          <Stack.Screen dangerouslySingular name="routines/new" />
          <Stack.Screen dangerouslySingular name="routines/[id]" />
          <Stack.Screen dangerouslySingular name="streak" />
          <Stack.Screen name="settings" />
          <Stack.Screen name="allow-access" />
        </Stack.Protected>
      </Stack>
    </SafeAreaProvider>
  );
}
