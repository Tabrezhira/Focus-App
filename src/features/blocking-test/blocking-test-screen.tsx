// Things to try on the phone that have no page yet. Test version only, removed in task 14.
import { useState } from 'react';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { Page } from '@/components/page';
import { PageTitle } from '@/components/page-title';
import { SwitchRow } from '@/components/switch-row';
import { getLockStatus } from '@/lib/api/lock';
import { getSessions } from '@/lib/api/sessions';
import { getSettings } from '@/lib/api/settings';
import { addTestParachute } from '@/lib/api/test-tools';
import { chooseTheme } from '@/theme/use-theme-colors';

function readSaved() {
  const sessions = getSessions();
  const last = sessions.latest();
  const { held, nextRefill } = sessions.parachutes();
  const { blocksShown, longestGapMs } = getLockStatus();
  return [
    `Last session: ${last ? `${last.status}, ${last.focusedSeconds} s` : 'none'}`,
    `Parachutes: ${held}, refill ${nextRefill}`,
    `Covered ${blocksShown} times, longest gap ${longestGapMs} ms`,
  ];
}

/** Theme, sound and parachute for tests. */
export function BlockingTestScreen() {
  const [saved, setSaved] = useState(readSaved);
  const [sound, setSound] = useState(() => getSettings().soundOn());
  return (
    <Page>
      <PageTitle title="Test screen" />
      {saved.map((line) => (
        <AppText key={line}>{line}</AppText>
      ))}
      <Button
        label="Add a test parachute"
        onPress={() => {
          addTestParachute();
          setSaved(readSaved());
        }}
      />
      <SwitchRow
        label="Dial sound"
        onChange={(on) => {
          getSettings().saveSoundOn(on);
          setSound(on);
        }}
        value={sound}
      />
      {(['light', 'dark', 'system'] as const).map((theme) => (
        <Button key={theme} label={`Theme: ${theme}`} onPress={() => chooseTheme(theme)} />
      ))}
    </Page>
  );
}
