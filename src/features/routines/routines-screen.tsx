// The Routines page: locks that start by themselves. One routine is open at a time and can be changed here.
import { router, useFocusEffect, useIsFocused } from 'expo-router';
import { useCallback, useEffect, useEffectEvent, useState } from 'react';
import { AppState, BackHandler, Keyboard, Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { BottomBar } from '@/components/bottom-bar';
import { Build } from '@/components/build';
import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { Icon } from '@/components/icon';
import { Page } from '@/components/page';
import { PageSlide } from '@/components/page-slide';
import { PixelText } from '@/components/pixel-text';
import { SteadyText } from '@/components/steady-text';
import { TimeRuler } from '@/components/time-ruler';
import { TopBar } from '@/components/top-bar';
import { TopCard } from '@/components/top-card';
import { closeTimeWindow, pickTime } from '@/lib/api/lock';
import type { Routine } from '@/lib/api/routine-store';
import { getRoutines } from '@/lib/api/routines';
import { click, prepareClick } from '@/lib/click';
import { useVisit } from '@/lib/page-turn';
import {
  cleanName,
  dayLine,
  isChanged,
  keepOrder,
  lengthText,
  nextRoutine,
  problemIn,
  saveState,
  shortLength,
  startsSoon,
  timesText,
  type RoutineDraft,
} from '@/lib/rules/routines';
import { PIXEL_HEIGHT, pixelWidth } from '@/lib/rules/pixels';
import { TOUCH_SIZE } from '@/theme/tokens';
import { useThemeColors } from '@/theme/use-theme-colors';
import { DaySwitches } from './day-switches';
import { LeaveSheet, NameSheet, NewSheet } from './routine-sheets';
import { RoutineSwitch } from './routine-switch';
import { RoutineTabs } from './routine-tabs';

const TIMES = [
  { key: 'start', label: 'Start' },
  { key: 'end', label: 'End' },
] as const;

/** The routine on the page. The id is null while it can't be saved yet. */
interface Open {
  id: string | null;
  draft: RoutineDraft;
}

/** Long enough that a moving ruler doesn't save every line. */
const SAVE_AFTER_MS = 600;

const SOON = 'Starts within 5 min. Leave to save it.';
const NOT_SAVED = 'Not saved. Change it to try again.';

const readList = () => getRoutines().list();
const openRoutine = (routine: Routine | undefined): Open | null =>
  routine ? { id: routine.id, draft: routine } : null;

/** Opens on the routine that starts next. */
export function RoutinesScreen() {
  const colors = useThemeColors();
  const [routines, setRoutines] = useState(readList);
  const [open, setOpen] = useState(() => openRoutine(nextRoutine(routines, new Date())));
  /** One higher when the times change without a ruler, so the rulers follow. */
  const [jumps, setJumps] = useState(0);
  const [sheet, setSheet] = useState<'new' | 'name' | null>(null);
  /** What to do after the question about changes that can't be saved. */
  const [leaving, setLeaving] = useState<{ go: () => void } | null>(null);
  const [failure, setFailure] = useState('');
  const [now, setNow] = useState(() => new Date());

  useFocusEffect(useCallback(() => setRoutines((before) => keepOrder(before, readList())), []));
  useEffect(prepareClick, []);
  // The clock window belongs to Android, so it would stay open over the Lock screen when a lock starts.
  useEffect(() => closeTimeWindow, []);

  const saved = routines.find(({ id }) => id === open?.id);
  const isActive = saved?.isActive ?? false;
  const hasChanges = open !== null && (!saved || isChanged(saved, open.draft));
  const problem = open ? problemIn(open.draft, open.id ?? undefined, routines) : null;

  // A new routine is on as soon as it is saved.
  const willBeOn = saved?.isActive ?? true;
  const state = saveState({
    hasChanges,
    problem,
    willBeOn,
    isSoon: open !== null && startsSoon(open.draft, now),
  });

  /** Saves the changes, if there are any and they are allowed. Returns false if they would be lost. */
  function save(): boolean {
    if (!open || !hasChanges) return true;
    if (problem) return false;
    try {
      const found = getRoutines().save(open.draft, open.id ?? undefined);
      if (found) return false;
    } catch {
      setFailure(NOT_SAVED);
      return false;
    }
    const list = keepOrder(routines, readList());
    setRoutines(list);
    // The rest stays as it is, because a finger may still be on a ruler.
    const added = list.find(({ id }) => !routines.some((before) => before.id === id));
    if (!open.id && added) setOpen((before) => before && { ...before, id: added.id });
    return true;
  }

  /** Without a tap, so not if the phone would lock a moment later. */
  const saveNow = useEffectEvent(() => {
    const time = new Date();
    if (open && willBeOn && startsSoon(open.draft, time)) setNow(time);
    else save();
  });
  const draft = open?.draft;
  useEffect(() => {
    const timer = setTimeout(() => saveNow(), SAVE_AFTER_MS);
    return () => clearTimeout(timer);
    // Also when only the reason that it couldn't be saved is gone.
  }, [draft, state]);
  useEffect(() => {
    if (state !== 'soon') return;
    const timer = setInterval(() => setNow(new Date()), 5000);
    return () => clearInterval(timer);
  }, [state]);
  // Another app or the end of this page doesn't wait for the timer.
  useEffect(() => {
    const listener = AppState.addEventListener('change', (state) => {
      if (state !== 'active') saveNow();
    });
    return () => {
      listener.remove();
      saveNow();
    };
  }, []);

  function show(next: Open | null) {
    setOpen(next);
    // The rulers go to its times, and a movement that was still going on no longer counts.
    setJumps((before) => before + 1);
    setFailure('');
    setSheet(null);
  }

  useVisit('routines', () => {
    if (!save()) return;
    const list = readList();
    setRoutines(list);
    show(openRoutine(nextRoutine(list, new Date())));
  });

  /** Does it now, or after asking if changes would be lost. */
  function leave(go: () => void) {
    if (save()) go();
    else setLeaving({ go });
  }

  // The back button saves or asks too, like the bottom bar. Only in front, because this page stays ready.
  const isInFront = useIsFocused();
  const goBack = useEffectEvent(() => leave(() => router.back()));
  useEffect(() => {
    if (!hasChanges || !isInFront) return;
    const listener = BackHandler.addEventListener('hardwareBackPress', () => {
      goBack();
      return true;
    });
    return () => listener.remove();
  }, [hasChanges, isInFront]);

  function edit(part: Partial<RoutineDraft>) {
    setFailure('');
    setNow(new Date());
    setOpen((before) => before && { ...before, draft: { ...before.draft, ...part } });
  }

  function remove(id: string) {
    try {
      getRoutines().remove(id);
      const list = keepOrder(routines, readList());
      setRoutines(list);
      show(openRoutine(nextRoutine(list, new Date())));
    } catch {
      setSheet(null);
      setFailure('It could not be deleted. Try again.');
    }
  }

  function switchTo(routine: Routine) {
    save();
    let found: string | null;
    try {
      found = getRoutines().setActive(routine.id, !routine.isActive);
    } catch {
      found = 'This could not be changed. Try again.';
    }
    setFailure(found ?? '');
    setRoutines(keepOrder(routines, readList()));
  }

  /** Forgets the changes, or a new routine as a whole. */
  const drop = () => show(openRoutine(saved ?? nextRoutine(routines, new Date())));

  async function chooseTime(key: 'start' | 'end', label: string, time: string) {
    Keyboard.dismiss();
    // Without a clock window, for example while the app closes, the time just stays.
    const chosen = await pickTime(`${label} time`, time).catch(() => null);
    if (!chosen) return;
    edit({ [key]: chosen });
    setJumps((before) => before + 1);
  }

  const message = failure || problem || (state === 'soon' ? SOON : '');
  // Quieter while it is off, as it then doesn't lock.
  const timeColor = isActive ? colors.text : colors.textMuted;
  return (
    <Page isClear page="routines" bar={<BottomBar current="routines" onLeave={leave} />}>
      <TopBar />
      {open ? (
        <TopCard
          accessibilityLabel={timesText(open.draft)}
          accessible
          page="routines"
          style={styles.times}
        >
          <View style={styles.big}>
            <Build columns={pixelWidth(open.draft.start)} page="routines" rows={PIXEL_HEIGHT}>
              <PixelText color={timeColor} square={7} text={open.draft.start} />
            </Build>
            <Build columns={pixelWidth(open.draft.end)} page="routines" rows={PIXEL_HEIGHT}>
              <PixelText color={timeColor} square={7} text={open.draft.end} />
            </Build>
          </View>
          <Build columns={48} page="routines" rows={1} style={styles.line}>
            {dayLine(open.draft).map((isOn, i) => (
              <View
                key={i}
                style={[
                  styles.half,
                  isOn
                    ? { backgroundColor: colors.accent }
                    : [styles.free, { backgroundColor: colors.textMuted }],
                ]}
              />
            ))}
          </Build>
        </TopCard>
      ) : null}

      <PageSlide page="routines" style={styles.folder}>
        <View style={styles.tabs}>
          <RoutineTabs
            onName={() => setSheet('name')}
            onNew={() => leave(() => setSheet('new'))}
            onOpen={(routine) => {
              if (routine.id === open?.id) setSheet('name');
              else leave(() => show(openRoutine(routine)));
            }}
            openId={open?.id ?? null}
            routines={routines}
            unsaved={open && !open.id ? { ...open.draft, name: cleanName(open.draft.name) } : null}
          />
          {open ? (
            <RoutineSwitch
              disabled={!saved}
              isOn={isActive}
              name={cleanName(open.draft.name)}
              onPress={() => {
                if (saved) switchTo(saved);
              }}
            />
          ) : null}
        </View>

        {open ? (
          <Card style={styles.card}>
            <DaySwitches
              days={open.draft.days}
              onChange={(days) => {
                click(false);
                edit({ days });
              }}
            />
            <SteadyText
              accessibilityLiveRegion="polite"
              accessibilityLabel={
                message || `${isActive ? 'On' : 'Off'}. ${lengthText(open.draft)}`
              }
              longest={[SOON, NOT_SAVED, ...routines.map(({ name }) => `Overlaps ${name}`)]}
              style={styles.center}
            >
              {message || `${isActive ? 'On' : 'Off'}  ·  ${shortLength(open.draft)}`}
            </SteadyText>

            <View style={styles.rulers}>
              {TIMES.map(({ key, label }) => (
                <View key={key} style={styles.fill}>
                  <TimeRuler
                    jumps={jumps}
                    label={`${label} time`}
                    onChange={(time) => {
                      click(time.endsWith(':00'));
                      edit({ [key]: time });
                    }}
                    time={open.draft[key]}
                  />
                  <Pressable
                    accessibilityHint="Opens a clock for an exact minute"
                    accessibilityLabel={`${label} time, ${open.draft[key]}`}
                    accessibilityRole="button"
                    onPress={() => void chooseTime(key, label, open.draft[key])}
                    style={styles.exact}
                  >
                    <AppText maxFontSizeMultiplier={1.5} style={styles.label}>
                      {label.toUpperCase()}
                    </AppText>
                    <Icon color={colors.textMuted} name="pen" size={12} />
                  </Pressable>
                </View>
              ))}
            </View>
          </Card>
        ) : (
          <View style={styles.empty}>
            <AppText style={styles.center} variant="strong">
              No routines yet. Add one and your phone locks by itself.
            </AppText>
            <Button kind="main" label="Add a routine" onPress={() => setSheet('new')} />
          </View>
        )}
      </PageSlide>

      {sheet === 'new' ? (
        <NewSheet onChoose={(draft) => show({ id: null, draft })} onClose={() => setSheet(null)} />
      ) : null}
      {sheet === 'name' && open ? (
        <NameSheet
          name={open.draft.name}
          onClose={() => setSheet(null)}
          onDelete={saved ? () => remove(saved.id) : drop}
          onRename={(name) => {
            edit({ name });
            setSheet(null);
          }}
        />
      ) : null}
      {leaving ? (
        <LeaveSheet
          onClose={() => setLeaving(null)}
          onDrop={() => {
            setLeaving(null);
            drop();
            leaving.go();
          }}
          problem={problem ?? 'Try again'}
        />
      ) : null}
    </Page>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  center: { textAlign: 'center' },
  times: { flexDirection: 'column', justifyContent: 'center', gap: 24 },
  big: { alignSelf: 'stretch', flexDirection: 'row', justifyContent: 'space-between' },
  line: { alignSelf: 'stretch', height: 12, flexDirection: 'row', alignItems: 'center', gap: 2 },
  half: { flex: 1, height: 6 },
  // Fainter, so the locked part doesn't depend on color.
  free: { opacity: 0.45 },
  folder: { flexGrow: 1 },
  // On top of the card without a gap, like a folder.
  tabs: { flexDirection: 'row', gap: 8 },
  card: {
    flexGrow: 1,
    flexDirection: 'column',
    alignItems: 'stretch',
    justifyContent: 'space-between',
    gap: 12,
    padding: 12,
    paddingTop: 16,
    borderTopLeftRadius: 0,
    borderTopRightRadius: 0,
  },
  rulers: { flexDirection: 'row', gap: 8 },
  exact: {
    minHeight: TOUCH_SIZE,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'center',
    columnGap: 6,
  },
  label: { fontSize: 12, letterSpacing: 1 },
  empty: { flexGrow: 1, justifyContent: 'center', gap: 20 },
});
