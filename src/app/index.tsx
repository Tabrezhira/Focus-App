// The start page. It shows the Lock screen, a result, Allow access or Start, depending on what is true.
// These are not separate routes, because a jump gets lost while other pages are being closed.
import { useRouter } from 'expo-router';
import { useState } from 'react';

import { AllowAccessScreen } from '@/features/allow-access/allow-access-screen';
import { usePermissions } from '@/features/allow-access/use-permissions';
import { StartScreen } from '@/features/start/start-screen';
import { LockScreen } from '@/features/lock/lock-screen';
import { ResultScreen } from '@/features/session/result-screen';
import { closeResult, useSessionState } from '@/features/session/session-state';
import { getSuitcase } from '@/lib/api/apps';
import { allOn, homePage, mustAsk } from '@/lib/rules/setup';
import { AlwaysBlack } from '@/theme/use-theme-colors';

/** Always the first page. During a lock it is the only one. */
export default function Home() {
  const router = useRouter();
  const { active, ended } = useSessionState();
  const ready = allOn(usePermissions());
  const shown = { isLocked: active !== null, hasResult: ended !== null };
  const mustAskNow = mustAsk({ ...shown, isReady: ready });
  const [isAsking, setIsAsking] = useState(mustAskNow);
  // Asks again when a step is turned off, and stays until Continue is tapped.
  if (mustAskNow && !isAsking) setIsAsking(true);

  function continueFromAccess() {
    setIsAsking(false);
    // An empty Suitcase means this is probably the first time.
    if (getSuitcase().length === 0) router.push('/suitcase');
  }

  function seeTower() {
    closeResult();
    // The Tower can only open once the result is gone, so this waits until the pages have changed.
    setTimeout(() => router.push('/tower'));
  }

  const page = homePage({ ...shown, isAsking });
  if (page === 'lock' && active) {
    return (
      <AlwaysBlack value>
        <LockScreen key={active.id} session={active} />
      </AlwaysBlack>
    );
  }
  if (page === 'result' && ended) {
    // The Tower can't open while a phone setting is off, so then there is only Done.
    return (
      <AlwaysBlack value>
        <ResultScreen key={ended.id} onSeeTower={ready ? seeTower : undefined} session={ended} />
      </AlwaysBlack>
    );
  }
  if (page === 'allow-access') return <AllowAccessScreen onContinue={continueFromAccess} />;
  return <StartScreen />;
}
