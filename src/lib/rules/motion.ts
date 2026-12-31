// How long things move. One place for the whole app.

/** In milliseconds. Short enough that nobody waits for it. */
export const MOTION = { press: 120, small: 180, page: 250, turn: 380 } as const;

/** press is a button under a finger, small is a card or a switch, page is most of the screen, turn is one state that becomes another. */
export type MotionSpeed = keyof typeof MOTION;

/** The length of a motion, or 0 if the phone asks for less of them. */
export function motionMs(speed: MotionSpeed, lessMotion: boolean): number {
  return lessMotion ? 0 : MOTION[speed];
}

/** The main pages, in the order of the bottom bar. */
export const MAIN_PAGES = ['start', 'bags', 'routines', 'stats'] as const;
export type MainPage = (typeof MAIN_PAGES)[number];

/** The side a page comes from: 1 is right and -1 is left, as in the bottom bar. */
export function sideOf(to: MainPage, from: MainPage): 1 | -1 {
  return MAIN_PAGES.indexOf(to) > MAIN_PAGES.indexOf(from) ? 1 : -1;
}
