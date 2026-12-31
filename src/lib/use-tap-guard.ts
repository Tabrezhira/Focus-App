// Joins the tap guard to the page it is used on.
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';

import { createTapGuard } from './rules/tap-guard';

/** Shared by all pages, for the moment after a sheet closes. The buttons below it are then in the same place. */
const afterSheet = createTapGuard();

/** Call when a sheet closes. */
export const sheetClosed = afterSheet.pageShown;

const never = () => false;

/**
 * Returns a check that is false for taps right after this page came to the front or a sheet closed.
 * `isExpected` is asked when the page comes to the front. If true, taps count at once.
 */
export function useTapGuard(isExpected: () => boolean = never): () => boolean {
  const [guard] = useState(() => createTapGuard());
  useFocusEffect(
    useCallback(() => {
      if (!isExpected()) guard.pageShown();
    }, [guard, isExpected]),
  );
  return () => guard.accepts() && afterSheet.accepts();
}
