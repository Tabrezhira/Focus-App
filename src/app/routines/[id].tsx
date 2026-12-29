// Route for changing a routine.
import { Redirect, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { EditRoutineScreen } from '@/features/routines/edit-routine-screen';
import { getRoutines } from '@/lib/api/routines';

/** The edit page of one routine. */
export default function EditRoutine() {
  const { id } = useLocalSearchParams<{ id: string }>();
  // Read once, so the page doesn't change while it closes after a delete.
  const [routine] = useState(() =>
    getRoutines()
      .list()
      .find((one) => one.id === id),
  );
  return routine ? <EditRoutineScreen routine={routine} /> : <Redirect href="/routines" />;
}
