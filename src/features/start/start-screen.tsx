// The Start page: choose a length and slide to start the lock.
import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { BottomBar } from '@/components/bottom-bar';
import { Card } from '@/components/card';
import { Fade } from '@/components/fade';
import { Page } from '@/components/page';
import { PartSquares } from '@/components/part-squares';
import { PixelText } from '@/components/pixel-text';
import { Ruler } from '@/components/ruler';
import { SlideButton } from '@/components/slide-button';
import { TopBar } from '@/components/top-bar';
import { startPomodoro, startSession } from '@/features/session/session-state';
import { getBags } from '@/lib/api/apps';
import { getSettings } from '@/lib/api/settings';
import { click, prepareClick } from '@/lib/click';
import { bagText, packedIn } from '@/lib/rules/bags';
import {
  clockText,
  MAX_MINUTES,
  MIN_MINUTES,
  opensText,
  setMinutes,
  SLIDER_MAX,
  spokenLength,
} from '@/lib/rules/length';
import { dotsOf, LIMITS, planText, spokenPomodoro } from '@/lib/rules/pomodoro';
import { useTapGuard } from '@/lib/use-tap-guard';
import { useWhenOpened } from '@/lib/use-when-opened';
import { CustomSheet } from './custom-sheet';
import { LengthCards } from './length-cards';
import { PomodoroCards } from './pomodoro-cards';
import { usePomodoro } from './use-pomodoro';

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
export function StartScreen() {
  const now = useNow();
  const acceptsTap = useTapGuard();
  const [minutes, setLength] = useState(() => getSettings().lastMinutes());
  const { isOn, turn, pomodoro, part, choosePart, change: changePart, ...more } = usePomodoro();
  const [bags, setBags] = useState(getBags);
  const packed = packedIn(bags);
  const [jumps, setJumps] = useState(0);
  const [isCustom, setIsCustom] = useState(false);
  const [failed, setFailed] = useState(false);

  // The bag can change on another page, and an app in it can be uninstalled.
  useFocusEffect(useCallback(() => setBags(getBags()), []));
  useWhenOpened(() => setBags(getBags()));
  useEffect(prepareClick, []);

  function change(wanted: number) {
    const next = setMinutes(wanted);
    // Always saved, because a fast finger can be ahead of what the page shows.
    setLength(next);
    if (next !== minutes) click(next % 15 === 0);
  }

  /** A length that doesn't come from the ruler, so the ruler must follow. */
  function jumpTo(wanted: number) {
    change(wanted);
    setJumps((before) => before + 1);
  }

  function changePomodoro(wanted: number) {
    const next = changePart(wanted);
    if (next !== pomodoro[part]) click(next % 5 === 0);
  }

  function start() {
    if (!acceptsTap()) return;
    try {
      const bag = { number: bags.chosen, apps: packed.length };
      if (isOn) {
        more.saveNow();
        startPomodoro(pomodoro, bag);
      } else {
        startSession(minutes, bag);
      }
    } catch {
      setFailed(true);
    }
  }

  const mode = isOn ? 'pomodoro' : 'normal';
  return (
    <Page
      bar={<BottomBar current="start" />}
      footer={
        <>
          {failed ? (
            <AppText accessibilityLiveRegion="polite" style={styles.center} variant="strong">
              The lock could not start. Try again.
            </AppText>
          ) : null}
          <SlideButton
            label="Slide to start"
            onDone={start}
            spoken={
              isOn
                ? `Start Pomodoro, ${spokenPomodoro(pomodoro)}`
                : // As in "45 minute lock", without the s.
                  `Start ${spokenLength(minutes).replace(/s\b/g, '')} lock`
            }
          />
          <AppText muted style={styles.center}>
            {`${isOn ? `${planText(now, pomodoro)}\n` : `${opensText(now, minutes)}. `}${bagText(bags.chosen, packed.length)}. You can’t cancel once it starts.`}
          </AppText>
        </>
      }
    >
      <TopBar />
      <Card kind="quiet" style={styles.clockCard}>
        <Fade change={mode} style={styles.clock}>
          {isOn ? (
            <>
              <PixelText
                label={`Pomodoro, ${spokenPomodoro(pomodoro)}`}
                square={16}
                text={clockText(pomodoro[part])}
              />
              <PartSquares parts={dotsOf(pomodoro)} size={8} />
            </>
          ) : (
            <PixelText
              label={`Session length, ${spokenLength(minutes)}`}
              square={16}
              text={clockText(minutes)}
            />
          )}
        </Fade>
      </Card>
      <Fade change={mode} style={styles.choices}>
        {isOn ? (
          <PomodoroCards
            onCycles={more.chooseCycles}
            onNormal={() => turn(false)}
            onPart={choosePart}
            part={part}
            pomodoro={pomodoro}
          />
        ) : (
          <LengthCards
            minutes={minutes}
            onChoose={jumpTo}
            onCustom={() => setIsCustom(true)}
            onPomodoro={() => turn(true)}
          />
        )}
        <View style={styles.ruler}>
          {isOn ? (
            <Ruler
              jumps={0}
              // A new ruler for each part, because its lines are different.
              key={part}
              label={part === 'focus' ? 'Focus length' : 'Break length'}
              longEvery={5}
              max={LIMITS[part].max}
              min={LIMITS[part].min}
              onChange={changePomodoro}
              spoken={spokenLength(pomodoro[part])}
              value={pomodoro[part]}
            />
          ) : (
            <Ruler
              label="Session length"
              jumps={jumps}
              key="length"
              lastLine={SLIDER_MAX}
              longEvery={15}
              max={MAX_MINUTES}
              min={MIN_MINUTES}
              onChange={change}
              spoken={spokenLength(minutes)}
              value={minutes}
            />
          )}
        </View>
      </Fade>
      {isCustom ? (
        <CustomSheet
          minutes={minutes}
          onChoose={(length) => {
            setIsCustom(false);
            jumpTo(length);
          }}
          onClose={() => setIsCustom(false)}
        />
      ) : null}
    </Page>
  );
}

const styles = StyleSheet.create({
  center: { textAlign: 'center' },
  clockCard: { minHeight: 144, justifyContent: 'center' },
  clock: { alignItems: 'center', gap: 14 },
  choices: { flexGrow: 1, minHeight: 260, flexDirection: 'row', gap: 8 },
  ruler: { width: 88 },
});
