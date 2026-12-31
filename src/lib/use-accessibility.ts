// What the phone's accessibility settings ask for.
import { useEffect, useState, useSyncExternalStore } from 'react';
import { AccessibilityInfo } from 'react-native';

/** True while a screen reader is on. */
export function useScreenReader(): boolean {
  const [isOn, setIsOn] = useState(false);
  useEffect(() => {
    AccessibilityInfo.isScreenReaderEnabled().then(setIsOn, () => undefined);
    const listener = AccessibilityInfo.addEventListener('screenReaderChanged', setIsOn);
    return () => listener.remove();
  }, []);
  return isOn;
}

// Read once for the whole app, so a page knows it before it first shows.
let lessMotion = false;
const listeners = new Set<() => void>();

function setLessMotion(isOn: boolean): void {
  lessMotion = isOn;
  listeners.forEach((onChange) => onChange());
}

AccessibilityInfo.isReduceMotionEnabled().then(setLessMotion, () => undefined);
AccessibilityInfo.addEventListener('reduceMotionChanged', setLessMotion);

function listen(onChange: () => void) {
  listeners.add(onChange);
  return () => listeners.delete(onChange);
}

/** True if the phone asks for less movement. */
export function useLessMotion(): boolean {
  return useSyncExternalStore(listen, () => lessMotion);
}
