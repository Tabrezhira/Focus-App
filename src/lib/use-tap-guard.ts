// Joins the tap guard to the page it is used on.
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';

import { createTapGuard } from './rules/tap-guard';

/** Shared by all pages, for the moment after a sheet closes. The buttons below it are then in the same place. */
const afterSheet = createTapGuard();

/** Call when a sheet closes. */
export const sheetClosed = afterSheet.pageShown;

/** Returns a check that is false for taps right after this page came to the front or a sheet closed. */
export function useTapGuard(): () => boolean {
  const [guard] = useState(() => createTapGuard());
  useFocusEffect(useCallback(() => guard.pageShown(), [guard]));
  return () => guard.accepts() && afterSheet.accepts();
}
