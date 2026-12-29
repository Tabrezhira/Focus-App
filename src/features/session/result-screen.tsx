// How a session ended: complete, ended early or interrupted.
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { Icon } from '@/components/icon';
import { Page } from '@/components/page';
import { rememberNewFloor } from '@/features/tower/new-floor';
import type { EndedSession } from '@/lib/api/session-store';
import { getTower } from '@/lib/api/tower';
import { resultText } from '@/lib/rules/sessions';
import { useWhenOpened } from '@/lib/use-when-opened';
import { fonts, textSizes } from '@/theme/tokens';
import { useThemeColors } from '@/theme/use-theme-colors';
import { closeResult } from './session-state';

interface ResultScreenProps {
  session: EndedSession;
  /** Closes the result and opens the Tower. Left out when the Tower can't open. */
  onSeeTower?: () => void;
}

/** Shows the time focused, and the floor of a finished session. Done goes back to the dial. */
export function ResultScreen({ session, onSeeTower }: ResultScreenProps) {
  const colors = useThemeColors();
  const { title, time, detail } = resultText(session);
  const isComplete = session.status === 'completed';
  const [tower, setTower] = useState(() => getTower().after(session.id));
  // The page can stay open until the next day, and then "today" is no longer right.
  useWhenOpened(() => setTower(getTower().after(session.id)));
  const newDay = tower?.newDay;
  useEffect(() => {
    if (newDay) rememberNewFloor(newDay);
  }, [newDay]);
  return (
    <Page
      footer={
        <>
          <Button kind="main" label="Done" onPress={closeResult} />
          {onSeeTower ? <Button label="See my Tower" onPress={onSeeTower} /> : null}
        </>
      }
    >
      <View accessibilityLiveRegion="polite" style={styles.middle}>
        <View
          style={[
            styles.circle,
            isComplete
              ? { backgroundColor: colors.accent, borderColor: colors.accent }
              : { borderColor: colors.textMuted },
          ]}
        >
          {isComplete ? (
            <Icon color={colors.onAccent} name="tick" size={48} />
          ) : (
            <Icon
              color={colors.textMuted}
              name={session.status === 'parachute' ? 'parachute' : 'broken'}
              size={44}
            />
          )}
        </View>
        <AppText accessibilityRole="header" style={styles.center} variant="title">
          {title}
        </AppText>
        <AppText
          maxFontSizeMultiplier={1.3}
          style={session.focusedSeconds < 60 ? styles.short : styles.time}
        >
          {time}
        </AppText>
        <AppText muted style={styles.center}>
          {detail}
        </AppText>
        {tower ? (
          <Card style={styles.tower}>
            <AppText style={styles.center} variant="strong">
              {tower.title}
            </AppText>
            <AppText muted style={styles.center}>
              {tower.streak}
            </AppText>
          </Card>
        ) : null}
      </View>
    </Page>
  );
}

const styles = StyleSheet.create({
  middle: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', gap: 16 },
  circle: {
    width: 100,
    height: 100,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 50,
    borderWidth: 2,
  },
  center: { textAlign: 'center' },
  tower: { alignSelf: 'stretch', flexDirection: 'column', gap: 4, paddingVertical: 14 },
  time: { fontFamily: fonts.mono, fontSize: textSizes.timer, fontWeight: '700' },
  short: { fontFamily: fonts.mono, fontSize: 32, fontWeight: '700' },
});
