// Decides which page the app opens on. The app also returns here if a phone setting is turned off.
import { Redirect } from 'expo-router';
import { useState } from 'react';

import { AllowAccessScreen } from '@/features/allow-access/allow-access-screen';
import { getPermissions } from '@/lib/api/lock';
import { firstPage } from '@/lib/rules/setup';

/** Opens the dial, or shows Allow access if a phone setting is off. */
export default function Index() {
  // Decided once, so the page stays until Continue is tapped, also when the last step is turned on.
  const [page] = useState(() => firstPage(getPermissions()));
  // Shown here and not through a redirect: a redirect gets lost while other pages are being closed.
  return page === '/focus' ? <Redirect href="/focus" /> : <AllowAccessScreen />;
}
