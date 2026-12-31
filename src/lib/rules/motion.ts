// How long things move. One place for the whole app.

/** In milliseconds. Short enough that nobody waits for it. */
export const MOTION = { press: 120, small: 180, page: 250, turn: 380 } as const;

/** press is a button under a finger, small is a card or a switch, page is most of the screen, turn is one state that becomes another. */
export type MotionSpeed = keyof typeof MOTION;

/** The length of a motion, or 0 if the phone asks for less of them. */
export function motionMs(speed: MotionSpeed, lessMotion: boolean): number {
  return lessMotion ? 0 : MOTION[speed];
}
