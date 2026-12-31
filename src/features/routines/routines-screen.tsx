// The Routines page: locks that start by themselves.
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { BottomBar } from '@/components/bottom-bar';
import { Button } from '@/components/button';
import { Page } from '@/components/page';
import { TopBar } from '@/components/top-bar';
import { getRoutines } from '@/lib/api/routines';
import { useTapGuard } from '@/lib/use-tap-guard';
import { RoutineCard } from './routine-card';

const read = () => getRoutines().list();

/** Lists all routines with their switches. */
export function RoutinesScreen() {
  const router = useRouter();
  const acceptsTap = useTapGuard();
  const [routines, setRoutines] = useState(read);
  const [problem, setProblem] = useState<{ id: string; text: string } | null>(null);
  // Read again after the edit page closes.
  useFocusEffect(
    useCallback(() => {
      setRoutines(read());
      setProblem(null);
    }, []),
  );

  function open(page: () => void) {
    if (acceptsTap()) page();
  }

  function switchTo(id: string, isActive: boolean) {
    try {
      const text = getRoutines().setActive(id, isActive);
      setProblem(text ? { id, text } : null);
    } catch {
      setProblem({ id, text: 'This could not be changed. Try again.' });
    }
    setRoutines(read());
  }

  return (
    <Page bar={<BottomBar current="routines" />}>
      <TopBar />
      <View style={styles.top}>
        <AppText accessibilityRole="header" style={styles.title} variant="title">
          Routines
        </AppText>
        <Button
          accessibilityLabel="New routine"
          kind="main"
          label="+ New"
          onPress={() => open(() => router.push('/routines/new'))}
          small
        />
      </View>
      {routines.map((routine) => (
        <RoutineCard
          key={routine.id}
          onOpen={() =>
            open(() => router.push({ pathname: '/routines/[id]', params: { id: routine.id } }))
          }
          onSwitch={(isActive) => switchTo(routine.id, isActive)}
          problem={problem?.id === routine.id ? problem.text : null}
          routine={routine}
        />
      ))}
      {routines.length === 0 ? (
        <View style={styles.empty}>
          <AppText style={styles.center} variant="strong">
            No routines yet. Add one and your phone locks by itself.
          </AppText>
        </View>
      ) : null}
    </Page>
  );
}

const styles = StyleSheet.create({
  top: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 12 },
  title: { flex: 1 },
  empty: { flexGrow: 1, justifyContent: 'center' },
  center: { textAlign: 'center' },
});
