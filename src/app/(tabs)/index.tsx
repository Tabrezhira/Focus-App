// The start page. It shows the Lock screen, a result, Allow access or Start, depending on what is true.
// These are not separate routes, because a jump gets lost while other pages are being closed.
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Fade } from '@/components/fade';
import { AllowAccessScreen } from '@/features/allow-access/allow-access-screen';
import { usePermissions } from '@/features/allow-access/use-permissions';
import { StartScreen } from '@/features/start/start-screen';
import { LockScreen } from '@/features/lock/lock-screen';
import { DoneScreen } from '@/features/session/done-screen';
import { closeResult, useSessionState } from '@/features/session/session-state';
import { getBags } from '@/lib/api/apps';
import { packedIn } from '@/lib/rules/bags';
import { MOTION } from '@/lib/rules/motion';
import { allOn, homePage, mustAsk } from '@/lib/rules/setup';
import { colors } from '@/theme/tokens';
import { AlwaysBlack, useThemeColors } from '@/theme/use-theme-colors';

/** Always the first page. During a lock it is the only one. */
export default function Home() {
  const router = useRouter();
  const { background } = useThemeColors();
  const { active, ended } = useSessionState();
  const ready = allOn(usePermissions());
  const shown = { isLocked: active !== null, hasResult: ended !== null };
  const mustAskNow = mustAsk({ ...shown, isReady: ready });
  const [isAsking, setIsAsking] = useState(mustAskNow);
  // Asks again when a step is turned off, and stays until Continue is tapped.
  if (mustAskNow && !isAsking) setIsAsking(true);

  function continueFromAccess() {
    setIsAsking(false);
    // An empty bag means this is probably the first time.
    if (packedIn(getBags()).length === 0) router.push('/bags');
  }

  function seeStreak() {
    closeResult();
    // The Streak page can only open once the result is gone, so this waits until the pages have changed.
    setTimeout(() => router.push('/streak'));
  }

  const page = homePage({ ...shown, isAsking });
  const [turn, setTurn] = useState({ page, before: page });
  if (turn.page !== page) setTurn({ page, before: turn.page });
  // Behind a page that fades in is the color of the last one, so no other color flashes between them.
  const wasBlack = turn.before === 'lock' || turn.before === 'result';
  // Once Start is all there, it lets the page below it show, because one main page slides over another.
  const isSettled = page === 'start' && turn.before === 'start';
  useEffect(() => {
    if (page !== 'start') return;
    const timer = setTimeout(() => setTurn({ page, before: page }), 2 * MOTION.page);
    return () => clearTimeout(timer);
  }, [page]);
  let content = <StartScreen isClear={isSettled} />;
  if (page === 'allow-access') content = <AllowAccessScreen onContinue={continueFromAccess} />;
  if (page === 'lock' && active) content = <LockScreen key={active.id} session={active} />;
  if (page === 'result' && ended) {
    // The Streak page can't open while a phone setting is off, so then the streak can't be tapped.
    content = (
      <DoneScreen key={ended.id} onSeeStreak={ready ? seeStreak : undefined} session={ended} />
    );
  }
  return (
    <View
      style={[
        styles.fill,
        isSettled ? null : { backgroundColor: wasBlack ? colors.black.background : background },
      ]}
    >
      <Fade change={page} speed="page" style={styles.fill}>
        <AlwaysBlack value={page === 'lock' || page === 'result'}>{content}</AlwaysBlack>
      </Fade>
    </View>
  );
}

const styles = StyleSheet.create({ fill: { flex: 1 } });
