// Joins the tap guard to the page it is used on.
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';

import { createTapGuard } from './rules/tap-guard';

/** Returns a check that is false for taps right after this page came to the front. */
export function useTapGuard(): () => boolean {
  const [guard] = useState(() => createTapGuard());
  useFocusEffect(useCallback(() => guard.pageShown(), [guard]));
  return guard.accepts;
}
