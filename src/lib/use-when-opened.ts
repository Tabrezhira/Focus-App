// Repeats something each time the app comes back to the front.
import { useEffect, useEffectEvent } from 'react';
import { AppState } from 'react-native';

/** Runs the action whenever the user returns to the app, for example from the phone's settings. */
export function useWhenOpened(action: () => void): void {
  const onOpened = useEffectEvent(action);
  useEffect(() => {
    const listener = AppState.addEventListener('change', (state) => {
      if (state === 'active') onOpened();
    });
    return () => listener.remove();
  }, []);
}
