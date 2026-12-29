// The dial page: choose a length, check the Suitcase and start the lock.
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppIcon } from '@/components/app-icon';
import { AppText } from '@/components/app-text';
import { BottomBar } from '@/components/bottom-bar';
import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { Icon } from '@/components/icon';
import { Page } from '@/components/page';
import { startSession } from '@/features/session/session-state';
import { getSuitcase } from '@/lib/api/apps';
import { getSessions } from '@/lib/api/sessions';
import { getSettings } from '@/lib/api/settings';
import { setMinutes, unlockTime } from '@/lib/rules/dial';
import { MAX_APPS } from '@/lib/rules/suitcase';
import { useTapGuard } from '@/lib/use-tap-guard';
import { useWhenOpened } from '@/lib/use-when-opened';
import { fonts, radius, textSizes, TOUCH_SIZE } from '@/theme/tokens';
import { useThemeColors } from '@/theme/use-theme-colors';
import { Dial, isMajor } from './dial';
import { clickDial, prepareDialFeedback } from './dial-feedback';

const BUTTONS = [-15, -5, 5, 15];

const readSaved = () => ({ packed: getSuitcase(), parachutes: getSessions().parachutes().held });

/** The clock, updated often enough for a time in minutes. */
function useNow(): Date {
  const [now, setNow] = useState(() => new Date());
  useWhenOpened(() => setNow(new Date()));
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 5000);
    return () => clearInterval(timer);
  }, []);
  return now;
}

/** The page the app opens on when no lock is running. */
export function FocusScreen() {
  const router = useRouter();
  const colors = useThemeColors();
  const now = useNow();
  const acceptsTap = useTapGuard();
  const [minutes, setLength] = useState(() => getSettings().lastMinutes());
  const [{ packed, parachutes }, setSaved] = useState(readSaved);
  const [failed, setFailed] = useState(false);

  // Both can change on another page, or in the phone's settings.
  useFocusEffect(useCallback(() => setSaved(readSaved()), []));
  useWhenOpened(() => setSaved(readSaved()));
  useEffect(prepareDialFeedback, []);

  function turn(wanted: number) {
    const next = setMinutes(wanted);
    if (next === minutes) return;
    setLength(next);
    clickDial(isMajor(next));
  }

  function start() {
    if (!acceptsTap()) return;
    try {
      startSession(minutes, packed.length);
    } catch {
      setFailed(true);
    }
  }

  return (
    <Page
      bar={<BottomBar current="focus" />}
      footer={
        <>
          {failed ? (
            <AppText accessibilityLiveRegion="polite" style={styles.center} variant="strong">
              The lock could not start. Try again.
            </AppText>
          ) : null}
          <Button kind="main" label="Start session" onPress={start} />
          <AppText muted style={styles.center}>
            You can’t cancel once it starts.
          </AppText>
        </>
      }
    >
      <View style={styles.row}>
        <AppText accessibilityRole="header" style={styles.fill} variant="title">
          Focus App
        </AppText>
        <View
          accessibilityLabel={`Parachutes left: ${parachutes}`}
          accessible
          style={[styles.parachutes, { backgroundColor: colors.card, borderColor: colors.border }]}
        >
          <Icon color={colors.accent} name="parachute" size={16} />
          <AppText variant="label">{parachutes}</AppText>
        </View>
        <Pressable
          accessibilityLabel="Settings"
          accessibilityRole="button"
          onPress={() => router.push('/settings')}
          style={styles.gear}
        >
          <Icon color={colors.text} name="gear" size={24} />
        </Pressable>
      </View>

      <Card style={styles.column}>
        <View style={styles.row}>
          <AppText muted style={styles.fill} variant="label">
            Session length
          </AppText>
          <AppText muted variant="label">
            Unlocks at {unlockTime(now, minutes)}
          </AppText>
        </View>
        <AppText maxFontSizeMultiplier={1.3} style={styles.minutes}>
          {minutes}
          <AppText maxFontSizeMultiplier={1.3} muted style={styles.unit}>
            {' min'}
          </AppText>
        </AppText>
        <View style={styles.row}>
          {BUTTONS.map((step) => (
            <View key={step} style={styles.fill}>
              <Button
                accessibilityLabel={`${Math.abs(step)} minutes ${step < 0 ? 'less' : 'more'}`}
                disabled={setMinutes(minutes + step) === minutes}
                label={step < 0 ? `−${-step}` : `+${step}`}
                onPress={() => turn(minutes + step)}
                small
              />
            </View>
          ))}
        </View>
      </Card>

      <View style={styles.row}>
        <AppText muted style={styles.fill} variant="label">
          Turn the dial
        </AppText>
        <AppText muted variant="label">
          5 to 180 min
        </AppText>
      </View>
      <Dial minutes={minutes} onTurn={turn} />

      <Pressable
        accessibilityLabel={`The Suitcase, ${packed.length} of ${MAX_APPS} packed`}
        accessibilityRole="button"
        onPress={() => router.push('/suitcase')}
        style={({ pressed }) => (pressed ? styles.pressed : null)}
      >
        <Card>
          <View style={styles.suitcase}>
            <View style={styles.row}>
              <AppText style={styles.fill} variant="strong">
                The Suitcase
              </AppText>
              <AppText variant="label">
                {packed.length}/{MAX_APPS}
              </AppText>
            </View>
            {packed.length > 0 ? (
              <View style={styles.row}>
                {packed.map((app) => (
                  <AppIcon app={app} key={app} />
                ))}
              </View>
            ) : (
              <AppText muted>Empty. Only Phone and Settings will work.</AppText>
            )}
          </View>
          <Icon color={colors.textMuted} name="next" />
        </Card>
      </Pressable>
    </Page>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  fill: { flex: 1 },
  center: { textAlign: 'center' },
  column: { flexDirection: 'column', alignItems: 'stretch', paddingVertical: 14 },
  parachutes: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  // Reaches into the page's edge, so the gear lines up with the cards below.
  gear: {
    width: TOUCH_SIZE,
    height: TOUCH_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: -12,
  },
  minutes: {
    fontFamily: fonts.mono,
    fontSize: textSizes.timer,
    fontWeight: '700',
    textAlign: 'center',
  },
  unit: { fontFamily: fonts.mono, fontSize: textSizes.title, fontWeight: '700' },
  suitcase: { flex: 1, gap: 8, paddingVertical: 6 },
  pressed: { transform: [{ scale: 0.98 }] },
});
