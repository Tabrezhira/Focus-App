// The page during a lock: time left, packed apps, Phone and the parachute. There is no cancel button.
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppIcon } from '@/components/app-icon';
import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { Icon } from '@/components/icon';
import { Page } from '@/components/page';
import { Sheet } from '@/components/sheet';
import { endWithParachute } from '@/features/session/session-state';
import type { InstalledApp } from '@/lib/api/app-list';
import { getSuitcase, listApps, openApp, openPhone } from '@/lib/api/apps';
import { endTestLock, getLockStatus } from '@/lib/api/lock';
import type { Session } from '@/lib/api/session-store';
import { getSessions } from '@/lib/api/sessions';
import { isTestVersion } from '@/lib/is-test-version';
import { unlockTime } from '@/lib/rules/length';
import { parachuteButton } from '@/lib/rules/parachutes';
import { useWhenOpened } from '@/lib/use-when-opened';
import { radius } from '@/theme/tokens';
import { useThemeColors } from '@/theme/use-theme-colors';
import { CountdownRing } from './countdown-ring';
import { HoldButton } from './hold-button';

/** Time left, rounded up to whole seconds. The lock module keeps the real time. */
function useRemaining(): number {
  const read = () => Math.ceil(getLockStatus().remainingMs / 1000) * 1000;
  const [remainingMs, setRemaining] = useState(read);
  useWhenOpened(() => setRemaining(read()));
  useEffect(() => {
    const timer = setInterval(() => setRemaining(read()), 250);
    return () => clearInterval(timer);
  }, []);
  return remainingMs;
}

/** Replaces the whole app while a lock is running. */
export function LockScreen({ session }: { session: Session }) {
  const colors = useThemeColors();
  const remainingMs = useRemaining();
  const [packed] = useState(getSuitcase);
  const [names, setNames] = useState<InstalledApp[]>([]);
  const [parachutes, setParachutes] = useState(() => getSessions().parachutes());
  const parachute = parachuteButton(parachutes);
  const [isAsking, setIsAsking] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    // Only screen readers need the names, so the page doesn't wait for them.
    listApps().then(setNames, () => undefined);
  }, []);
  useWhenOpened(() => setParachutes(getSessions().parachutes()));

  function open(app: string) {
    setMessage(openApp(app) ? '' : 'This app could not be opened.');
  }

  function leaveEarly() {
    try {
      endWithParachute();
    } catch {
      setIsAsking(false);
      setMessage('The parachute could not be used. The lock is still running.');
    }
  }

  return (
    <Page
      footer={
        <>
          <Button
            disabled={parachute.isOff}
            label={parachute.label}
            onPress={() => setIsAsking(true)}
          />
          <AppText muted style={styles.center}>
            {parachute.note}
          </AppText>
          {isTestVersion ? <Button label="End test lock" onPress={endTestLock} small /> : null}
        </>
      }
    >
      <View style={styles.top}>
        <View style={[styles.light, { backgroundColor: colors.accent }]} />
        <AppText accessibilityRole="header" style={styles.fill} variant="label">
          PHONE LOCKED
        </AppText>
        <AppText muted variant="label">
          UNTIL {unlockTime(session.plannedEndAt, 0)}
        </AppText>
      </View>

      <View style={styles.middle}>
        {session.routineName ? (
          <AppText style={styles.center} variant="title">
            {session.routineName}
          </AppText>
        ) : null}
        <CountdownRing remainingMs={remainingMs} totalMs={session.plannedMinutes * 60_000} />
      </View>

      <View style={styles.apps}>
        {packed.map((app) => (
          <Pressable
            accessibilityLabel={`Open ${names.find(({ id }) => id === app)?.name ?? 'packed app'}`}
            accessibilityRole="button"
            key={app}
            onPress={() => open(app)}
            style={[styles.app, { backgroundColor: colors.card, borderColor: colors.border }]}
          >
            <AppIcon app={app} />
          </Pressable>
        ))}
        <Pressable
          accessibilityLabel="Open Phone"
          accessibilityRole="button"
          onPress={openPhone}
          style={[styles.app, { backgroundColor: colors.card, borderColor: colors.border }]}
        >
          <Icon color={colors.text} name="phone" size={24} />
        </Pressable>
      </View>
      <AppText accessibilityLiveRegion="polite" muted={message === ''} style={styles.center}>
        {message ||
          (packed.length > 0
            ? 'Tap an app to open it. Phone always works.'
            : 'Phone always works.')}
      </AppText>

      <Sheet onClose={() => setIsAsking(false)} title="End early?" visible={isAsking}>
        <AppText>This uses 1 parachute. Hold the button until it is full, then let go.</AppText>
        <HoldButton label="Hold to end" onDone={leaveEarly} />
        <Button kind="dark" label="Stay focused" onPress={() => setIsAsking(false)} />
      </Sheet>
    </Page>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  light: { width: 8, height: 8, borderRadius: 4 },
  fill: { flex: 1 },
  center: { textAlign: 'center' },
  middle: { flexGrow: 1, justifyContent: 'center', gap: 16, paddingVertical: 12 },
  apps: { flexDirection: 'row', justifyContent: 'center', gap: 10 },
  app: {
    width: 54,
    height: 54,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.button,
    borderWidth: 1,
  },
});
