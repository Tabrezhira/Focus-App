// Creates, changes or deletes one routine.
import { useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { Page } from '@/components/page';
import { PageTitle } from '@/components/page-title';
import { Sheet } from '@/components/sheet';
import { closeTimeWindow } from '@/lib/api/lock';
import type { Routine } from '@/lib/api/routine-store';
import { getRoutines } from '@/lib/api/routines';
import { DEFAULT_NAME, lengthText, LONGEST_NAME, type RoutineDraft } from '@/lib/rules/routines';
import { fonts, radius, textSizes } from '@/theme/tokens';
import { useThemeColors } from '@/theme/use-theme-colors';
import { DayButtons } from './day-buttons';
import { TemplateButtons } from './template-buttons';
import { TimeButton } from './time-button';

/** What a new routine starts with, from the owner's mockup. */
const BLANK: RoutineDraft = { name: '', days: [1, 2, 3, 4, 5], start: '20:00', end: '21:30' };

/** Without a routine it makes a new one, which can start from a template. */
export function EditRoutineScreen({ routine }: { routine?: Routine }) {
  const router = useRouter();
  const colors = useThemeColors();
  const [draft, setDraft] = useState<RoutineDraft>(routine ?? BLANK);
  const [isAsking, setIsAsking] = useState(false);
  const [failure, setFailure] = useState('');
  const isDone = useRef(false);
  const problem = getRoutines().problem(draft, routine?.id);

  // The clock window belongs to Android, so it would stay open over the Lock screen when a lock starts.
  useEffect(() => closeTimeWindow, []);

  function edit(part: Partial<RoutineDraft>) {
    setFailure('');
    setDraft((before) => ({ ...before, ...part }));
  }

  /** Does it and goes back to the list, or says that it failed. */
  function finish(action: () => string | null, failed: string) {
    // A quick second tap must not close the page below too.
    if (isDone.current) return;
    setIsAsking(false);
    try {
      const found = action();
      if (found) {
        setFailure(found);
      } else {
        isDone.current = true;
        router.back();
      }
    } catch {
      setFailure(failed);
    }
  }

  const save = () =>
    finish(() => getRoutines().save(draft, routine?.id), 'It could not be saved. Try again.');

  function remove(id: string) {
    finish(() => {
      getRoutines().remove(id);
      return null;
    }, 'It could not be deleted. Try again.');
  }

  return (
    <Page
      footer={
        <>
          <AppText accessibilityLiveRegion="polite" style={styles.center} variant="strong">
            {failure || problem || lengthText(draft)}
          </AppText>
          <Button disabled={problem !== null} kind="main" label="Save routine" onPress={save} />
          {routine ? <Button label="Delete routine" onPress={() => setIsAsking(true)} /> : null}
        </>
      }
    >
      <PageTitle title={routine ? 'Edit routine' : 'New routine'} />

      {routine ? null : (
        <View style={styles.part}>
          <AppText variant="strong">Start from a template</AppText>
          <TemplateButtons onChoose={edit} />
        </View>
      )}

      <View style={styles.part}>
        <AppText variant="strong">Name</AppText>
        <TextInput
          accessibilityLabel="Name"
          cursorColor={colors.accent}
          maxLength={LONGEST_NAME}
          onChangeText={(name) => edit({ name })}
          placeholder={DEFAULT_NAME}
          placeholderTextColor={colors.textMuted}
          returnKeyType="done"
          style={[
            styles.name,
            { backgroundColor: colors.card, borderColor: colors.textMuted, color: colors.text },
          ]}
          value={draft.name}
        />
      </View>

      <View style={styles.part}>
        <AppText variant="strong">Days</AppText>
        <DayButtons days={draft.days} onChange={(days) => edit({ days })} />
      </View>

      <View style={styles.times}>
        <TimeButton label="Start time" onChange={(start) => edit({ start })} time={draft.start} />
        <TimeButton label="End time" onChange={(end) => edit({ end })} time={draft.end} />
      </View>

      <AppText muted>Uses the bag that is open on the Bags page when it starts.</AppText>

      {routine ? (
        <Sheet onClose={() => setIsAsking(false)} title="Delete this routine?" visible={isAsking}>
          <AppText>
            {routine.name} will not lock your phone again. Its past sessions and floors stay.
          </AppText>
          <Button kind="dark" label="Delete" onPress={() => remove(routine.id)} />
          <Button label="Keep it" onPress={() => setIsAsking(false)} />
        </Sheet>
      ) : null}
    </Page>
  );
}

const styles = StyleSheet.create({
  part: { gap: 8 },
  name: {
    minHeight: 52,
    paddingHorizontal: 16,
    borderRadius: radius.button,
    borderWidth: 1,
    fontFamily: fonts.text,
    fontSize: textSizes.bodyLarge,
  },
  times: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  center: { textAlign: 'center' },
});
