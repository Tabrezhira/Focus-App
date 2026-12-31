// The Routines page: locks that start by themselves. One routine is open at a time and can be changed here.
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useEffectEvent, useState } from 'react';
import { AppState, BackHandler, Keyboard, Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { BottomBar } from '@/components/bottom-bar';
import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { Icon } from '@/components/icon';
import { Page } from '@/components/page';
import { PixelText } from '@/components/pixel-text';
import { SteadyText } from '@/components/steady-text';
import { Switch } from '@/components/switch';
import { TimeRuler } from '@/components/time-ruler';
import { TopBar } from '@/components/top-bar';
import { closeTimeWindow, pickTime } from '@/lib/api/lock';
import type { Routine } from '@/lib/api/routine-store';
import { getRoutines } from '@/lib/api/routines';
import { click, prepareClick } from '@/lib/click';
import {
  cleanName,
  dayLine,
  isChanged,
  keepOrder,
  lengthText,
  nextRoutine,
  problemIn,
  timesText,
  type RoutineDraft,
} from '@/lib/rules/routines';
import { fonts, TOUCH_SIZE } from '@/theme/tokens';
import { useThemeColors } from '@/theme/use-theme-colors';
import { DaySwitches } from './day-switches';
import { LeaveSheet, NameSheet, NewSheet } from './routine-sheets';
import { RoutineTabs } from './routine-tabs';

const TIMES = [
  { key: 'start', label: 'Start' },
  { key: 'end', label: 'End' },
] as const;

/** The times and days that take the most words. */
const LONGEST_TIMES = { days: [2, 3, 4, 6, 7], start: '08:00', end: '19:55' };

/** The routine on the page. The id is null while it can't be saved yet. */
interface Open {
  id: string | null;
  draft: RoutineDraft;
}

/** Long enough that a moving ruler doesn't save every line. */
const SAVE_AFTER_MS = 600;

const readList = () => getRoutines().list();
const openRoutine = (routine: Routine | undefined): Open | null =>
  routine ? { id: routine.id, draft: routine } : null;

/** Opens on the routine that starts next. */
export function RoutinesScreen() {
  const colors = useThemeColors();
  const [routines, setRoutines] = useState(readList);
  const [open, setOpen] = useState(() => openRoutine(nextRoutine(routines, new Date())));
  /** One higher each time another routine is shown. */
  const [shown, setShown] = useState(0);
  /** One higher when the times change without a ruler, so the rulers follow. */
  const [jumps, setJumps] = useState(0);
  const [sheet, setSheet] = useState<'new' | 'name' | null>(null);
  /** What to do after the question about changes that can't be saved. */
  const [leaving, setLeaving] = useState<{ go: () => void } | null>(null);
  const [failure, setFailure] = useState('');

  useFocusEffect(useCallback(() => setRoutines(readList()), []));
  useEffect(prepareClick, []);
  // The clock window belongs to Android, so it would stay open over the Lock screen when a lock starts.
  useEffect(() => closeTimeWindow, []);

  const saved = routines.find(({ id }) => id === open?.id);
  const hasChanges = open !== null && (!saved || isChanged(saved, open.draft));
  const problem = open ? problemIn(open.draft, open.id ?? undefined, routines) : null;

  /** Saves the changes, if there are any and they are allowed. Returns false if they would be lost. */
  function save(): boolean {
    if (!open || !hasChanges) return true;
    if (problem) return false;
    try {
      const found = getRoutines().save(open.draft, open.id ?? undefined);
      if (found) return false;
    } catch {
      setFailure('It could not be saved. Change it again to try once more.');
      return false;
    }
    const list = keepOrder(routines, readList());
    setRoutines(list);
    // The rest stays as it is, because a finger may still be on a ruler.
    const added = list.find(({ id }) => !routines.some((before) => before.id === id));
    if (!open.id && added) setOpen((before) => before && { ...before, id: added.id });
    return true;
  }

  const saveNow = useEffectEvent(() => save());
  const draft = open?.draft;
  useEffect(() => {
    const timer = setTimeout(() => saveNow(), SAVE_AFTER_MS);
    return () => clearTimeout(timer);
  }, [draft]);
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

  // Only while something would be lost.
  const isStuck = hasChanges && problem !== null;
  useFocusEffect(
    useCallback(() => {
      if (!isStuck) return;
      const listener = BackHandler.addEventListener('hardwareBackPress', () => {
        setLeaving({ go: () => router.back() });
        return true;
      });
      return () => listener.remove();
    }, [isStuck]),
  );

  function show(next: Open | null) {
    setOpen(next);
    setShown((before) => before + 1);
    setFailure('');
    setSheet(null);
  }

  /** Does it now, or after asking if changes would be lost. */
  function leave(go: () => void) {
    if (save()) go();
    else setLeaving({ go });
  }

  function edit(part: Partial<RoutineDraft>) {
    setFailure('');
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

  return (
    <Page bar={<BottomBar current="routines" onLeave={leave} />}>
      <TopBar />
      <RoutineTabs
        onNew={() => leave(() => setSheet('new'))}
        onOpen={(routine) => {
          if (routine.id !== open?.id) leave(() => show(openRoutine(routine)));
        }}
        openId={open?.id ?? null}
        routines={routines}
        unsaved={open && !open.id ? { ...open.draft, name: cleanName(open.draft.name) } : null}
      />
      {open ? (
        <Card
          accessibilityLabel={timesText(open.draft)}
          accessible
          kind="quiet"
          style={styles.times}
        >
          <View style={styles.big}>
            <PixelText square={7} text={open.draft.start} />
            <PixelText square={7} text={open.draft.end} />
          </View>
          <View style={styles.line}>
            {dayLine(open.draft).map((isOn, i) => (
              <View
                key={i}
                style={[
                  styles.half,
                  isOn ? styles.halfOn : null,
                  { backgroundColor: isOn ? colors.accent : colors.textMuted },
                ]}
              />
            ))}
          </View>
        </Card>
      ) : null}

      {open ? (
        <Card style={styles.card}>
          <View style={styles.top}>
            <Pressable
              accessibilityHint="Changes the name or deletes the routine"
              accessibilityLabel={cleanName(open.draft.name)}
              accessibilityRole="button"
              onPress={() => setSheet('name')}
              style={styles.name}
            >
              <AppText numberOfLines={2} style={styles.shrink} variant="strong">
                {cleanName(open.draft.name)}
              </AppText>
              <Icon color={colors.textMuted} name="pen" size={18} />
            </Pressable>
            {saved ? (
              <Pressable
                accessibilityLabel={`${saved.name} is on`}
                accessibilityRole="switch"
                accessibilityState={{ checked: saved.isActive }}
                onPress={() => switchTo(saved)}
                style={styles.switch}
              >
                <Switch isOn={saved.isActive} />
              </Pressable>
            ) : (
              <AppText muted>New</AppText>
            )}
          </View>

          <DaySwitches
            days={open.draft.days}
            onChange={(days) => {
              click(false);
              edit({ days });
            }}
          />
          <SteadyText
            accessibilityLiveRegion="polite"
            longest={[lengthText(LONGEST_TIMES)]}
            style={styles.center}
          >
            {failure || problem || lengthText(open.draft)}
          </SteadyText>

          <View style={styles.rulers}>
            {TIMES.map(({ key, label }) => (
              <View key={key} style={styles.fill}>
                <TimeRuler
                  // Another routine gets new rulers, so an old finger movement can't change it.
                  key={shown}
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
                  <AppText maxFontSizeMultiplier={1.5} muted>
                    {label}
                  </AppText>
                  <AppText maxFontSizeMultiplier={1.5} style={styles.exactTime}>
                    {open.draft[key]}
                  </AppText>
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

      {sheet === 'new' ? (
        <NewSheet onChoose={(draft) => show({ id: null, draft })} onClose={() => setSheet(null)} />
      ) : null}
      {sheet === 'name' && open ? (
        <NameSheet
          name={open.draft.name}
          onClose={() => setSheet(null)}
          onDelete={saved ? () => remove(saved.id) : undefined}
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
  shrink: { flexShrink: 1 },
  center: { textAlign: 'center' },
  times: { minHeight: 144, flexDirection: 'column', justifyContent: 'center', gap: 20 },
  big: { alignSelf: 'stretch', flexDirection: 'row', justifyContent: 'space-around' },
  line: { alignSelf: 'stretch', height: 12, flexDirection: 'row', alignItems: 'center', gap: 2 },
  // Higher where it is locked, so it doesn't depend on color.
  half: { flex: 1, height: 4 },
  halfOn: { height: 12 },
  card: {
    flexGrow: 1,
    flexDirection: 'column',
    alignItems: 'stretch',
    justifyContent: 'space-between',
    gap: 12,
    padding: 12,
  },
  top: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  name: { flex: 1, minHeight: TOUCH_SIZE, flexDirection: 'row', alignItems: 'center', gap: 8 },
  switch: { minWidth: TOUCH_SIZE, minHeight: TOUCH_SIZE, justifyContent: 'center' },
  rulers: { flexDirection: 'row', gap: 8 },
  exact: {
    minHeight: TOUCH_SIZE,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'center',
    columnGap: 6,
  },
  exactTime: { fontFamily: fonts.mono, fontSize: 16, fontWeight: '700' },
  empty: { flexGrow: 1, justifyContent: 'center', gap: 20 },
});
