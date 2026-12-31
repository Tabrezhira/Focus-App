// The Routines page: locks that start by themselves. One routine is open at a time and can be changed here.
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { BackHandler, Keyboard, Pressable, StyleSheet, View } from 'react-native';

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

/** The routine on the page. The id is null while it isn't saved yet. */
interface Open {
  id: string | null;
  draft: RoutineDraft;
}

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
  /** What to do after the question about changes that aren't saved. */
  const [leaving, setLeaving] = useState<{ go: () => void } | null>(null);
  const [failure, setFailure] = useState('');

  useFocusEffect(useCallback(() => setRoutines(readList()), []));
  useEffect(prepareClick, []);
  // The clock window belongs to Android, so it would stay open over the Lock screen when a lock starts.
  useEffect(() => closeTimeWindow, []);

  const saved = routines.find(({ id }) => id === open?.id);
  const hasChanges = open !== null && (!saved || isChanged(saved, open.draft));
  const problem = open ? problemIn(open.draft, open.id ?? undefined, routines) : null;

  // Only while this page is in front and something would be lost.
  useFocusEffect(
    useCallback(() => {
      if (!hasChanges) return;
      const listener = BackHandler.addEventListener('hardwareBackPress', () => {
        setLeaving({ go: () => router.back() });
        return true;
      });
      return () => listener.remove();
    }, [hasChanges]),
  );

  function show(next: Open | null) {
    setOpen(next);
    setFailure('');
    setSheet(null);
    setJumps((before) => before + 1);
  }

  /** Does it now, or after asking if there are changes. */
  function leave(go: () => void) {
    if (hasChanges) setLeaving({ go });
    else go();
  }

  function edit(part: Partial<RoutineDraft>) {
    setFailure('');
    setOpen((before) => before && { ...before, draft: { ...before.draft, ...part } });
  }

  /** Returns false if it could not be saved. */
  function save(): boolean {
    if (!open) return false;
    const id = open.id ?? undefined;
    try {
      const found = getRoutines().save(open.draft, id);
      if (found) {
        setFailure(found);
        return false;
      }
    } catch {
      setFailure('It could not be saved. Try again.');
      return false;
    }
    const list = readList();
    const isNew = ({ id }: Routine) => !routines.some((before) => before.id === id);
    setRoutines(list);
    show(openRoutine(list.find(open.id ? ({ id }) => id === open.id : isNew)));
    return true;
  }

  function remove(id: string) {
    try {
      getRoutines().remove(id);
      const list = readList();
      setRoutines(list);
      show(openRoutine(nextRoutine(list, new Date())));
    } catch {
      setSheet(null);
      setFailure('It could not be deleted. Try again.');
    }
  }

  function switchTo(routine: Routine) {
    let found: string | null;
    try {
      found = getRoutines().setActive(routine.id, !routine.isActive);
    } catch {
      found = 'This could not be changed. Try again.';
    }
    setFailure(found ?? '');
    setRoutines(readList());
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
    <Page
      bar={<BottomBar current="routines" onLeave={leave} />}
      footer={
        // Always there, so the page stays still when the first change is made.
        open ? (
          <View style={styles.buttons}>
            <View style={styles.fill}>
              <Button disabled={!hasChanges} label={saved ? 'Undo' : 'Don’t add'} onPress={drop} />
            </View>
            <View style={styles.fill}>
              <Button
                accessibilityLabel="Save routine"
                disabled={problem !== null || !hasChanges}
                kind="main"
                label="Save"
                onPress={save}
              />
            </View>
          </View>
        ) : null
      }
    >
      <TopBar />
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

      {/* The empty page has its own button for the first routine. */}
      {open || routines.length > 0 ? (
        <RoutineTabs
          onNew={() => leave(() => setSheet('new'))}
          onOpen={(routine) => {
            if (routine.id !== open?.id) leave(() => show(openRoutine(routine)));
          }}
          openId={open?.id ?? null}
          routines={routines}
        />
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
                  key={open.id}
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
          <AppText muted style={styles.center}>
            Uses the bag that is open on the Bags page when it starts.
          </AppText>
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
          onSave={() => {
            setLeaving(null);
            if (save()) leaving.go();
          }}
          problem={problem}
        />
      ) : null}
    </Page>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  shrink: { flexShrink: 1 },
  center: { textAlign: 'center' },
  buttons: { flexDirection: 'row', gap: 8 },
  times: { minHeight: 144, flexDirection: 'column', justifyContent: 'center', gap: 20 },
  big: { alignSelf: 'stretch', flexDirection: 'row', justifyContent: 'space-around' },
  line: { alignSelf: 'stretch', height: 12, flexDirection: 'row', alignItems: 'center', gap: 2 },
  // Higher where it is locked, so it doesn't depend on color.
  half: { flex: 1, height: 4 },
  halfOn: { height: 12 },
  card: { flexDirection: 'column', alignItems: 'stretch', gap: 12, padding: 12 },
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
