// Settings: parachutes, permissions, theme, sound, the floating timer and the app's version.
import Constants from 'expo-constants';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet } from 'react-native';

import { AppText } from '@/components/app-text';
import { Card } from '@/components/card';
import { Icon } from '@/components/icon';
import { Page } from '@/components/page';
import { PageTitle } from '@/components/page-title';
import { SwitchRow } from '@/components/switch-row';
import { getSessions } from '@/lib/api/sessions';
import { getSettings } from '@/lib/api/settings';
import { shortDate } from '@/lib/rules/parachutes';
import { useWhenOpened } from '@/lib/use-when-opened';
import { useThemeChoice, useThemeColors } from '@/theme/use-theme-colors';
import { ThemeSheet, themeNames } from './theme-sheet';

/** One line with a name and a value. It is a button if it has an action. */
function Row({ label, value, onPress }: { label: string; value: string; onPress?: () => void }) {
  const colors = useThemeColors();
  const row = (
    <Card>
      <AppText style={styles.fill} variant="strong">
        {label}
      </AppText>
      <AppText variant="label">{value}</AppText>
      {onPress ? <Icon color={colors.textMuted} name="next" /> : null}
    </Card>
  );
  return (
    <Pressable
      accessibilityLabel={`${label}, ${value}`}
      accessibilityRole={onPress ? 'button' : 'text'}
      accessible
      disabled={!onPress}
      onPress={onPress}
      style={({ pressed }) => (pressed ? styles.pressed : null)}
    >
      {row}
    </Pressable>
  );
}

/** Opens from the gear at the top of the main pages. */
export function SettingsScreen() {
  const router = useRouter();
  const theme = useThemeChoice();
  const [{ held, nextRefill }, setParachutes] = useState(() => getSessions().parachutes());
  const [sound, setSound] = useState(() => getSettings().soundOn());
  const [floatingTimer, setFloatingTimer] = useState(() => getSettings().floatingTimerOn());
  const [isChoosing, setIsChoosing] = useState(false);
  useWhenOpened(() => setParachutes(getSessions().parachutes()));

  function changeSound(on: boolean) {
    getSettings().saveSoundOn(on);
    setSound(on);
  }

  function changeFloatingTimer(on: boolean) {
    getSettings().saveFloatingTimerOn(on);
    setFloatingTimer(on);
  }

  return (
    <Page>
      <PageTitle title="Settings" />
      <Row label="Parachutes" value={`${held} left`} />
      <Row label="Next refill" value={shortDate(nextRefill)} />
      <AppText muted>You get 1 on the first of the month, if you have none left.</AppText>
      {/* This page closes when a permission is turned off, so here they are always all on. */}
      <Row label="Permissions" onPress={() => router.push('/allow-access')} value="All on" />
      <Row label="Theme" onPress={() => setIsChoosing(true)} value={themeNames[theme]} />
      <Card>
        <SwitchRow label="Sound and vibration" onChange={changeSound} value={sound} />
      </Card>
      <Card>
        <SwitchRow label="Floating timer" onChange={changeFloatingTimer} value={floatingTimer} />
      </Card>
      <AppText muted>Shows the time left on top of your packed apps during a lock.</AppText>
      <Card kind="quiet">
        <AppText style={styles.note}>
          Your focus data is only on this phone. Uninstalling the app erases it.
        </AppText>
      </Card>
      <AppText muted style={styles.version}>
        Version {Constants.expoConfig?.version}
      </AppText>
      <ThemeSheet chosen={theme} onClose={() => setIsChoosing(false)} visible={isChoosing} />
    </Page>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  pressed: { transform: [{ scale: 0.98 }] },
  note: { flex: 1, textAlign: 'center' },
  version: { textAlign: 'center' },
});
