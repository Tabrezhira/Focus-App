// What the phone's accessibility settings ask for.
import { useEffect, useState } from 'react';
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

/** True if the phone asks for less movement. */
export function useLessMotion(): boolean {
  const [isOn, setIsOn] = useState(false);
  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setIsOn, () => undefined);
    const listener = AccessibilityInfo.addEventListener('reduceMotionChanged', setIsOn);
    return () => listener.remove();
  }, []);
  return isOn;
}
