// How one main page turns into another: the lower part slides, and the drawing at the top breaks up and builds up.
import { useEffect, useEffectEvent } from 'react';
import { Animated } from 'react-native';

import { MAIN_PAGES, motionMs, sideOf, type MainPage } from './rules/motion';
import { moveTo } from './use-motion';

// Outside the pages, because opening one page also moves the other. All but Start wait beside it, out of view.
const values = Object.fromEntries(
  MAIN_PAGES.map((page) => [
    page,
    {
      /** 0 is in place, 1 is one page width to the right and -1 to the left. */
      slide: new Animated.Value(page === 'start' ? 0 : 1),
      /** From 0, nothing to see, to 1, the whole drawing. */
      build: new Animated.Value(page === 'start' ? 1 : 0),
    },
  ]),
) as Record<MainPage, { slide: Animated.Value; build: Animated.Value }>;

let inFront: MainPage | null = null;
const visitors = new Set<(page: MainPage) => void>();

/** The two moving values of a page. */
export const pageTurn = (page: MainPage) => values[page];

/** Brings a page to its place and moves the last one away. Called each time a page comes to the front. */
export function arrive(page: MainPage, lessMotion: boolean): void {
  const last = inFront;
  inFront = page;
  const { slide, build } = values[page];
  const slideMs = motionMs('page', lessMotion);
  const breakMs = motionMs('small', lessMotion);
  const isTurning = last !== null && last !== page;
  if (isTurning) {
    const side = sideOf(page, last);
    slide.setValue(lessMotion ? 0 : side);
    build.setValue(lessMotion ? 1 : 0);
    moveTo(values[last].slide, -side, slideMs);
    moveTo(values[last].build, 0, breakMs);
    visitors.forEach((visit) => visit(page));
  }
  moveTo(slide, 0, slideMs);
  // The new drawing starts just before the old one is gone, so the card itself never blinks.
  moveTo(build, 1, motionMs('turn', lessMotion), { delay: isTurning ? breakMs * 0.8 : 0 });
}

/** Runs the action when this page is opened from another main page, but not when Settings above it closes. */
export function useVisit(page: MainPage | undefined, action: () => void): void {
  const onVisit = useEffectEvent((opened: MainPage) => {
    if (opened === page) action();
  });
  useEffect(() => {
    const visit = (opened: MainPage) => onVisit(opened);
    visitors.add(visit);
    return () => {
      visitors.delete(visit);
    };
  }, []);
}
