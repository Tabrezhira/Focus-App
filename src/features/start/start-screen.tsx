// The Start page: choose a length and slide to start the lock.
import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { BottomBar } from '@/components/bottom-bar';
import { Build } from '@/components/build';
import { Page } from '@/components/page';
import { PageSlide } from '@/components/page-slide';
import { PartSquares } from '@/components/part-squares';
import { PixelText } from '@/components/pixel-text';
import { Ruler } from '@/components/ruler';
import { SlideButton } from '@/components/slide-button';
import { TopBar } from '@/components/top-bar';
import { TopCard } from '@/components/top-card';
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
import { PIXEL_HEIGHT, pixelWidth } from '@/lib/rules/pixels';
import { dotsOf, LIMITS, planText, spokenPomodoro } from '@/lib/rules/pomodoro';
import { useMotion } from '@/lib/use-motion';
import { useTapGuard } from '@/lib/use-tap-guard';
import { useWhenOpened } from '@/lib/use-when-opened';
import { CardRows } from './card-rows';
import { CustomSheet } from './custom-sheet';
import { LengthCards } from './length-cards';
import { ModeLayer } from './mode-layer';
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
export function StartScreen({ isClear }: { isClear: boolean }) {
  const now = useNow();
  const acceptsTap = useTapGuard();
  const [minutes, setLength] = useState(() => getSettings().lastMinutes());
  const {
    isOn,
    turn: switchTo,
    pomodoro,
    part,
    choosePart,
    change: changePart,
    ...more
  } = usePomodoro();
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

  const turn = useMotion(isOn ? 1 : 0, { speed: 'turn' });
  // Only read aloud. For the eye, the page has no text below the button.
  const about = `${isOn ? planText(now, pomodoro) : opensText(now, minutes)}. ${bagText(bags.chosen, packed.length)}. You can’t cancel once it starts.`;
  const lengthCards = { minutes, onChoose: jumpTo, onCustom: () => setIsCustom(true) };
  const pomodoroCards = {
    onCycles: more.chooseCycles,
    onPart: choosePart,
    part,
    pomodoro,
    turn,
  };
  return (
    <Page
      bar={<BottomBar current="start" />}
      isClear={isClear}
      page="start"
      footer={
        <PageSlide page="start">
          <SlideButton
            label={failed ? 'Could not start. Try again.' : 'Slide to start'}
            onDone={start}
            spoken={`${
              isOn
                ? `Start Pomodoro, ${spokenPomodoro(pomodoro)}`
                : // As in "45 minute lock", without the s.
                  `Start ${spokenLength(minutes).replace(/s\b/g, '')} lock`
            }. ${about}`}
          />
        </PageSlide>
      }
    >
      <TopBar />
      <TopCard page="start" style={styles.clock}>
        <ModeLayer isShown={isOn} mode="pomodoro" style={styles.numbers} turn={turn}>
          <Build columns={pixelWidth(clockText(pomodoro[part]))} page="start" rows={PIXEL_HEIGHT}>
            <PixelText
              label={`Pomodoro, ${spokenPomodoro(pomodoro)}`}
              square={16}
              text={clockText(pomodoro[part])}
            />
          </Build>
          {/* Below the numbers and outside the layout, so the numbers stay in the middle. */}
          <View style={styles.squares}>
            <Build columns={36} page="start" rows={2}>
              <PartSquares parts={dotsOf(pomodoro)} size={8} />
            </Build>
          </View>
        </ModeLayer>
        <ModeLayer isShown={!isOn} mode="normal" style={styles.numbers} turn={turn}>
          <Build columns={pixelWidth(clockText(minutes))} page="start" rows={PIXEL_HEIGHT}>
            <PixelText
              label={`Session length, ${spokenLength(minutes)}`}
              square={16}
              text={clockText(minutes)}
            />
          </Build>
        </ModeLayer>
      </TopCard>
      <PageSlide page="start" style={styles.choices}>
        <CardRows
          isPomodoro={isOn}
          normal={[
            <LengthCards {...lengthCards} key="first" row="first" />,
            <LengthCards {...lengthCards} key="second" row="second" />,
          ]}
          onSwitch={() => switchTo(!isOn)}
          pomodoro={[
            <PomodoroCards {...pomodoroCards} key="first" row="first" />,
            <PomodoroCards {...pomodoroCards} key="second" row="second" />,
          ]}
          turn={turn}
        />
        <View style={styles.ruler}>
          <ModeLayer isShown={isOn} mode="pomodoro" style={styles.fill} turn={turn}>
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
          </ModeLayer>
          <ModeLayer isShown={!isOn} mode="normal" turn={turn}>
            <Ruler
              label="Session length"
              jumps={jumps}
              lastLine={SLIDER_MAX}
              longEvery={15}
              max={MAX_MINUTES}
              min={MIN_MINUTES}
              onChange={change}
              spoken={spokenLength(minutes)}
              value={minutes}
            />
          </ModeLayer>
        </View>
      </PageSlide>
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
  fill: { flex: 1 },
  clock: { paddingVertical: 0 },
  numbers: { flex: 1, alignSelf: 'stretch', alignItems: 'center', justifyContent: 'center' },
  squares: { position: 'absolute', bottom: 13, left: 0, right: 0 },
  choices: { flexGrow: 1, minHeight: 260, flexDirection: 'row', gap: 8 },
  ruler: { width: 100 },
});
