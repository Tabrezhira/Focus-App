// The page after a lock: finished or ended early, today, the streak and this week.
import { useState } from 'react';
import { Pressable, Share, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Card } from '@/components/card';
import { Icon } from '@/components/icon';
import { Page } from '@/components/page';
import { PixelText } from '@/components/pixel-text';
import { Press } from '@/components/press';
import type { EndedSession } from '@/lib/api/session-store';
import { getStats } from '@/lib/api/stats';
import { earnedText } from '@/lib/rules/parachutes';
import { resultText, shareText } from '@/lib/rules/sessions';
import { spokenWeek } from '@/lib/rules/streak';
import { useWhenOpened } from '@/lib/use-when-opened';
import { radius } from '@/theme/tokens';
import { useThemeColors } from '@/theme/use-theme-colors';
import { closeResult } from './session-state';

interface DoneScreenProps {
  session: EndedSession;
  /** Closes the page and opens the Streak page. Left out when it can't open. */
  onSeeStreak?: () => void;
}

/** The tick goes back to Start. */
export function DoneScreen({ session, onSeeStreak }: DoneScreenProps) {
  const colors = useThemeColors();
  const { title, minutes, detail } = resultText(session);
  const [result, setResult] = useState(() => getStats().result(session.id));
  // The page can stay open until the next day, and then "today" is no longer right.
  useWhenOpened(() => setResult(getStats().result(session.id)));
  const { todayMinutes, streak, week } = result;
  const note = earnedText(session.earned) ?? result.note;

  const number = (value: string, label: string) => (
    <Card accessible style={styles.number}>
      <AppText adjustsFontSizeToFit numberOfLines={1} style={styles.big}>
        {value}
      </AppText>
      <AppText maxFontSizeMultiplier={1.5} muted style={styles.center}>
        {label}
      </AppText>
    </Card>
  );

  return (
    <Page
      footer={
        <>
          <Press
            accessibilityLabel="Done"
            accessibilityRole="button"
            onPress={closeResult}
            style={[styles.done, { backgroundColor: colors.text }]}
          >
            <Icon color={colors.background} name="tick" size={28} />
          </Press>
          {session.status === 'completed' ? (
            <Press
              accessibilityLabel="Share"
              accessibilityRole="button"
              // Android shows its own window. Closing it changes nothing here.
              onPress={() =>
                void Share.share({ message: shareText(session.focusedSeconds, streak) }).catch(
                  () => undefined,
                )
              }
              style={[styles.share, { backgroundColor: colors.cardAlt }]}
            >
              <Icon color={colors.text} name="share" size={22} />
            </Press>
          ) : null}
        </>
      }
    >
      <View style={styles.name}>
        <PixelText square={3.5} text="FOCUS" />
      </View>
      <Card accessibilityLiveRegion="polite" accessibilityRole="header" style={styles.title}>
        <PixelText
          label={title === 'DONE' ? 'Session complete' : 'Session ended early'}
          square={14}
          text={title}
        />
      </Card>
      <AppText style={styles.center}>{detail}</AppText>
      <View style={styles.row}>
        {number(minutes, 'Min · this session')}
        {number(String(todayMinutes), 'Min · today')}
      </View>
      <Pressable
        accessibilityHint={onSeeStreak ? 'Opens your streak' : undefined}
        accessibilityLabel={`Streak, ${streak} ${streak === 1 ? 'day' : 'days'}. ${spokenWeek(week)}`}
        accessibilityRole={onSeeStreak ? 'button' : 'text'}
        disabled={!onSeeStreak}
        onPress={onSeeStreak}
      >
        <Card style={styles.streak}>
          <View style={styles.days}>
            <AppText maxFontSizeMultiplier={1.3} style={[styles.big, { color: colors.accent }]}>
              {streak}
            </AppText>
            <AppText maxFontSizeMultiplier={1.3} muted>
              Day streak
            </AppText>
          </View>
          <View style={styles.week}>
            {week.map(({ day, letter, counts, isSaved, isToday }) => (
              <View key={day} style={styles.day}>
                <View
                  style={[styles.square, { backgroundColor: counts ? colors.text : colors.border }]}
                >
                  {isSaved ? <Icon color={colors.text} name="shield" size={16} /> : null}
                  {isToday ? (
                    <View style={[styles.today, { backgroundColor: colors.accent }]} />
                  ) : null}
                </View>
                <AppText
                  maxFontSizeMultiplier={1.3}
                  muted={!isToday}
                  style={isToday ? styles.todayLetter : null}
                >
                  {letter}
                </AppText>
              </View>
            ))}
          </View>
        </Card>
      </Pressable>
      {note ? (
        <Card kind="quiet" style={styles.note}>
          <AppText style={styles.center} variant="strong">
            {note}
          </AppText>
        </Card>
      ) : null}
    </Page>
  );
}

const styles = StyleSheet.create({
  center: { textAlign: 'center' },
  name: { minHeight: 40, alignItems: 'center', justifyContent: 'center' },
  title: { minHeight: 144, justifyContent: 'center' },
  row: { flexDirection: 'row', gap: 8 },
  number: { flex: 1, minHeight: 130, flexDirection: 'column', justifyContent: 'center', gap: 4 },
  big: { fontSize: 40, fontWeight: '700' },
  streak: { minHeight: 110, justifyContent: 'space-between' },
  days: { alignItems: 'center' },
  week: { flexDirection: 'row', gap: 6 },
  day: { alignItems: 'center', gap: 4 },
  square: { width: 22, height: 22, alignItems: 'center', justifyContent: 'center' },
  today: { width: 10, height: 10 },
  todayLetter: { fontWeight: '700' },
  note: { justifyContent: 'center' },
  done: {
    minHeight: 64,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.card,
  },
  share: {
    width: 54,
    height: 54,
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.pill,
  },
});
