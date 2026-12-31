// Frame around every screen.
import { NavigationBar } from 'expo-navigation-bar';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { usePermissions } from '@/features/allow-access/use-permissions';
import { useSessionState, useWatchLock } from '@/features/session/session-state';
import { allOn } from '@/lib/rules/setup';
import { useLessMotion } from '@/lib/use-accessibility';
import { colors as themes } from '@/theme/tokens';
import { useIsDark, useThemeColors, useThemeOnAndroid } from '@/theme/use-theme-colors';

/** Puts the start page below any page that is opened by a link, so the back button leads to it. */
export const unstable_settings = { anchor: 'index' };

/** Root layout. Screens draw their own titles. */
export default function RootLayout() {
  const colors = useThemeColors();
  const isDark = useIsDark();
  const { active, ended } = useSessionState();
  const ready = allOn(usePermissions());
  const tab = { animation: useLessMotion() ? 'none' : 'fade' } as const;
  // The pages during and after a lock are black in both themes.
  const isBlack = active !== null || ended !== null;
  const barStyle = isDark || isBlack ? 'light' : 'dark';
  const backgroundColor = isBlack ? themes.black.background : colors.background;
  useThemeOnAndroid();
  useWatchLock();
  return (
    <SafeAreaProvider>
      {/* The color of the icons in both phone bars, so the opposite of the page. */}
      <StatusBar style={barStyle} />
      <NavigationBar style={barStyle} />
      {/* While one page fades into another, this color is behind both. */}
      <View style={[styles.fill, { backgroundColor }]}>
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: colors.background },
          }}
        >
          <Stack.Screen name="index" />
          {/* These close when a lock starts, a result shows or a phone setting is turned off. */}
          <Stack.Protected guard={ready && !active && !ended}>
            {/* These fade and never open twice, because they are tabs and not deeper pages. */}
            <Stack.Screen dangerouslySingular name="bags" options={tab} />
            <Stack.Screen dangerouslySingular name="stats" options={tab} />
            <Stack.Screen dangerouslySingular name="routines" options={tab} />
            {/* Never twice, or a double tap leaves an old copy below the page. */}
            <Stack.Screen dangerouslySingular name="streak" />
            <Stack.Screen name="settings" />
            <Stack.Screen name="allow-access" />
          </Stack.Protected>
        </Stack>
      </View>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({ fill: { flex: 1 } });
