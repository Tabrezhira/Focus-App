// Keeps the 4 phone settings up to date on the screen.
import { useState } from 'react';

import { getPermissions, type LockPermissions } from '@/lib/api/lock';
import { useWhenOpened } from '@/lib/use-when-opened';

/** Which settings are on. Read again each time the user returns to the app. */
export function usePermissions(): LockPermissions {
  const [permissions, setPermissions] = useState(getPermissions);
  useWhenOpened(() => setPermissions(getPermissions()));
  return permissions;
}
