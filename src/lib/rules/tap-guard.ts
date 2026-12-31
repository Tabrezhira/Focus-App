// Ignores taps right after a page appears. The second tap of a double tap would otherwise hit
// whatever is in the same place on the next page, and that could start or end something.
const QUIET_MS = 500;

/** Creates a guard for one page. */
export function createTapGuard(now: () => number = Date.now) {
  let shownAt = Number.NEGATIVE_INFINITY;
  return {
    /** Call each time the page comes to the front. */
    pageShown: () => {
      shownAt = now();
    },
    /** False for a tap that came too soon to be meant for this page. */
    accepts: () => {
      const passed = now() - shownAt;
      return passed < 0 || passed >= QUIET_MS;
    },
  };
}
