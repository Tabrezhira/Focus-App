// The page during a lock: time left, 15 more minutes, the packed apps, Phone and the way out. There is no cancel button.
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppIcon } from '@/components/app-icon';
import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { Icon } from '@/components/icon';
import { Page } from '@/components/page';
import { PixelText } from '@/components/pixel-text';
import { SlideButton } from '@/components/slide-button';
import { endWithParachute, extendSession } from '@/features/session/session-state';
import type { InstalledApp } from '@/lib/api/app-list';
import { getBags, listApps, openApp, openPhone } from '@/lib/api/apps';
import { endTestLock, getLockStatus } from '@/lib/api/lock';
import { spokenRemaining } from '@/lib/api/lock-status';
import type { Session } from '@/lib/api/session-store';
import { getSessions } from '@/lib/api/sessions';
import { isTestVersion } from '@/lib/is-test-version';
import { packedIn } from '@/lib/rules/bags';
import { clockText, unlockTime } from '@/lib/rules/length';
import { nextText } from '@/lib/rules/parachutes';
import { useWhenOpened } from '@/lib/use-when-opened';
import { radius } from '@/theme/tokens';
import { useThemeColors } from '@/theme/use-theme-colors';
import { LongerCard } from './longer-card';
import { SecondsCard } from './seconds-card';

/** The end moves a few milliseconds with each reading. Only a bigger difference is a new end. */
const SAME_END_MS = 2000;

function readLock(before?: { remainingMs: number; endsAt: number }) {
  const { remainingMs } = getLockStatus();
  // From the time left and not from the database, so it follows a changed clock like the notification does.
  const endsAt = Date.now() + remainingMs;
  return {
    // Rounded up to whole seconds. The lock module keeps the real time.
    remainingMs: Math.ceil(remainingMs / 1000) * 1000,
    endsAt: before && Math.abs(endsAt - before.endsAt) < SAME_END_MS ? before.endsAt : endsAt,
  };
}

/** The time left and when the lock ends. */
function useLock() {
  const [lock, setLock] = useState(() => readLock());
  useWhenOpened(() => setLock(readLock));
  useEffect(() => {
    const timer = setInterval(() => setLock(readLock), 250);
    return () => clearInterval(timer);
  }, []);
  return lock;
}

/** Replaces the whole app while a lock is running. */
export function LockScreen({ session }: { session: Session }) {
  const colors = useThemeColors();
  const { remainingMs, endsAt } = useLock();
  const [packed] = useState(() => packedIn(getBags()));
  const [names, setNames] = useState<InstalledApp[]>([]);
  const [parachutes, setParachutes] = useState(() => getSessions().parachutes());
  const [message, setMessage] = useState('');
  const { held } = parachutes;

  useEffect(() => {
    // Only screen readers need the names, so the page doesn't wait for them.
    listApps().then(setNames, () => undefined);
  }, []);
  useWhenOpened(() => setParachutes(getSessions().parachutes()));

  function open(app: string) {
    setMessage(openApp(app) ? '' : 'This app could not be opened.');
  }

  /** Runs something that changes the lock, and says so if it didn't work. */
  function attempt(change: () => void, failed: string) {
    try {
      change();
      setMessage('');
    } catch {
      setMessage(failed);
    }
  }

  return (
    <Page
      footer={
        <>
          <SlideButton
            confirm="Yes, end the session"
            disabled={held < 1}
            icon="parachute"
            label={held < 1 ? 'No parachute left' : 'Slide to exit'}
            onDone={() =>
              attempt(
                endWithParachute,
                'The parachute could not be used. The lock is still running.',
              )
            }
            spoken={held < 1 ? 'No parachute left' : 'End early with 1 parachute'}
            to="left"
          />
          <AppText accessibilityLiveRegion="polite" muted={message === ''} style={styles.center}>
            {message ||
              (held < 1
                ? nextText(parachutes)
                : 'This uses 1 parachute. There is no other way out.')}
          </AppText>
          <View style={styles.apps}>
            <View style={[styles.light, { backgroundColor: colors.accent }]} />
            {packed.map((app) => (
              <Pressable
                accessibilityLabel={`Open ${names.find(({ id }) => id === app)?.name ?? 'packed app'}`}
                accessibilityRole="button"
                key={app}
                onPress={() => open(app)}
                style={styles.touch}
              >
                <View style={[styles.app, { backgroundColor: colors.card }]}>
                  <AppIcon app={app} />
                </View>
              </Pressable>
            ))}
            <Pressable
              accessibilityLabel="Open Phone"
              accessibilityRole="button"
              onPress={openPhone}
              style={styles.touch}
            >
              <View style={[styles.app, styles.phone, { backgroundColor: colors.cardAlt }]}>
                <Icon color={colors.text} name="phone" size={24} />
              </View>
            </Pressable>
          </View>
          {isTestVersion ? <Button label="End test lock" onPress={endTestLock} small /> : null}
        </>
      }
    >
      <View style={styles.name}>
        {session.routineName ? (
          <AppText accessibilityRole="header" style={styles.center} variant="title">
            {session.routineName}
          </AppText>
        ) : (
          <PixelText label="Phone locked" square={3.5} text="FOCUS" />
        )}
      </View>
      <Card
        accessibilityLabel={spokenRemaining(remainingMs)}
        accessibilityRole="timer"
        accessible
        style={styles.clock}
      >
        <PixelText square={16} text={clockText(Math.floor(remainingMs / 60_000))} />
      </Card>
      <View style={styles.row}>
        <SecondsCard
          remainingMs={remainingMs}
          totalMs={(session.plannedMinutes + session.addedMinutes) * 60_000}
        />
        {session.isFromRoutine ? null : (
          <LongerCard
            added={session.addedMinutes}
            onLonger={() => attempt(extendSession, 'The lock could not be made longer.')}
          />
        )}
      </View>
      <View style={styles.row}>
        <Card accessible style={styles.info}>
          <AppText maxFontSizeMultiplier={1.5} muted variant="label">
            ENDS
          </AppText>
          <AppText maxFontSizeMultiplier={1.5} variant="title">
            {unlockTime(new Date(endsAt), 0)}
          </AppText>
        </Card>
        <Card accessibilityLabel={`Parachutes left: ${held}`} accessible style={styles.info}>
          <Icon color={colors.text} name="parachute" size={24} />
          <AppText maxFontSizeMultiplier={1.5} variant="strong">
            {held}
          </AppText>
        </Card>
      </View>
    </Page>
  );
}

const styles = StyleSheet.create({
  center: { textAlign: 'center' },
  name: { minHeight: 40, alignItems: 'center', justifyContent: 'center' },
  clock: { minHeight: 144, justifyContent: 'center' },
  row: { flexDirection: 'row', gap: 8 },
  info: { flex: 1, minHeight: 84, flexDirection: 'column', justifyContent: 'center', gap: 4 },
  // Reaches into the page's edges, so 6 apps and Phone keep their full touch size on a narrow phone.
  apps: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: -12,
  },
  light: { width: 8, height: 8, borderRadius: 4 },
  touch: { flex: 1, maxWidth: 60, paddingHorizontal: 3 },
  app: {
    height: 54,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.button,
  },
  phone: { borderRadius: radius.pill },
});
