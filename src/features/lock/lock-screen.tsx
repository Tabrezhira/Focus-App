// The page during a lock: time left, 15 more minutes, the packed apps, Phone and the way out. There is no cancel button.
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppIcon } from '@/components/app-icon';
import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { Fade } from '@/components/fade';
import { Icon } from '@/components/icon';
import { Page } from '@/components/page';
import { PixelText } from '@/components/pixel-text';
import { SlideButton } from '@/components/slide-button';
import { SteadyText } from '@/components/steady-text';
import { endWithParachute, extendSession } from '@/features/session/session-state';
import type { InstalledApp } from '@/lib/api/app-list';
import { getBags, listApps, openApp, openPhone } from '@/lib/api/apps';
import { endTestLock } from '@/lib/api/lock';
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
import { PartCard } from './part-card';
import { SecondsCard } from './seconds-card';
import { useLock } from './use-lock';

const NO_PARACHUTE = 'The parachute could not be used. The lock is still running.';
const ONE_WAY_OUT = 'This uses 1 parachute. There is no other way out.';

const timeOf = (ms: number) => unlockTime(new Date(ms), 0);

/** Replaces the whole app while a lock is running. */
export function LockScreen({ session }: { session: Session }) {
  const colors = useThemeColors();
  const { all, part } = useLock();
  const { pomodoro } = session;
  const partMinutes = pomodoro
    ? pomodoro[part.isBreak ? 'rest' : 'focus']
    : session.plannedMinutes + session.addedMinutes;
  const [packed] = useState(() => packedIn(getBags()));
  const [names, setNames] = useState<InstalledApp[]>([]);
  const [parachutes, setParachutes] = useState(() => getSessions().parachutes());
  const [message, setMessage] = useState('');
  const { held } = parachutes;
  const kind = part.isBreak ? 'break' : 'focus';

  useEffect(() => {
    // Only screen readers need the names, so the page doesn't wait for them.
    listApps().then(setNames, () => undefined);
  }, []);
  useWhenOpened(() => setParachutes(getSessions().parachutes()));

  function open(app: string) {
    setMessage(openApp(app) ? '' : 'This app could not be opened.');
  }

  function time(name: string, at: number) {
    return (
      <Card accessible style={styles.info}>
        <AppText maxFontSizeMultiplier={1.2} muted numberOfLines={1} variant="label">
          {name}
        </AppText>
        <AppText adjustsFontSizeToFit maxFontSizeMultiplier={1.5} numberOfLines={1} variant="title">
          {timeOf(at)}
        </AppText>
      </Card>
    );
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
            onDone={() => attempt(endWithParachute, NO_PARACHUTE)}
            spoken={held < 1 ? 'No parachute left' : 'End early with 1 parachute'}
            to="left"
          />
          <SteadyText
            accessibilityLiveRegion="polite"
            longest={[NO_PARACHUTE, ONE_WAY_OUT, nextText(parachutes)]}
            muted={message === ''}
            style={styles.center}
          >
            {message || (held < 1 ? nextText(parachutes) : ONE_WAY_OUT)}
          </SteadyText>
          <Fade change={kind} speed="page">
            {part.isBreak ? (
              <View accessible style={styles.open}>
                <AppText variant="strong">Your phone is open</AppText>
                <AppText muted style={styles.center}>
                  {`It locks again by itself at ${timeOf(part.endsAt)}.`}
                </AppText>
              </View>
            ) : (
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
            )}
          </Fade>
          {isTestVersion ? <Button label="End test lock" onPress={endTestLock} small /> : null}
        </>
      }
    >
      {/* A focus and a break fade into each other. */}
      <Fade change={kind} speed="page" style={styles.main}>
        <View style={styles.name}>
          {session.routineName ? (
            <AppText accessibilityRole="header" style={styles.center} variant="title">
              {session.routineName}
            </AppText>
          ) : (
            <PixelText
              label={part.isBreak ? 'Break, phone open' : 'Phone locked'}
              square={3.5}
              text="FOCUS"
            />
          )}
        </View>
        <Card
          accessibilityLabel={`${spokenRemaining(part.remainingMs)}${pomodoro ? (part.isBreak ? ' of the break' : ' of this focus') : ''}`}
          accessibilityRole="timer"
          accessible
          style={styles.clock}
        >
          <PixelText square={16} text={clockText(Math.floor(part.remainingMs / 60_000))} />
        </Card>
        <View style={styles.row}>
          <SecondsCard remainingMs={part.remainingMs} totalMs={partMinutes * 60_000} />
          {pomodoro ? <PartCard cycles={pomodoro.cycles} part={part} /> : null}
          {session.isFromRoutine || pomodoro ? null : (
            <LongerCard
              added={session.addedMinutes}
              onLonger={() => attempt(extendSession, 'The lock could not be made longer.')}
            />
          )}
        </View>
        <View style={styles.row}>
          {/* After the last focus there is no break. */}
          {pomodoro && (part.isBreak || part.cycle < pomodoro.cycles)
            ? time(part.isBreak ? 'LOCKS AT' : 'BREAK AT', part.endsAt)
            : null}
          {time(pomodoro ? 'DONE' : 'ENDS', all.endsAt)}
          <Card accessibilityLabel={`Parachutes left: ${held}`} accessible style={styles.info}>
            <Icon color={colors.text} name="parachute" size={24} />
            <AppText maxFontSizeMultiplier={1.5} variant="strong">
              {held}
            </AppText>
          </Card>
        </View>
      </Fade>
    </Page>
  );
}

const styles = StyleSheet.create({
  center: { textAlign: 'center' },
  main: { gap: 12 },
  name: { minHeight: 40, alignItems: 'center', justifyContent: 'center' },
  clock: { minHeight: 144, justifyContent: 'center' },
  row: { flexDirection: 'row', gap: 8 },
  open: { minHeight: 54, alignItems: 'center', justifyContent: 'center', gap: 4 },
  info: {
    flex: 1,
    paddingHorizontal: 6,
    minHeight: 84,
    flexDirection: 'column',
    justifyContent: 'center',
    gap: 4,
  },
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
