// The checklist of phone settings, opened from Settings. The start page shows the same one when a step is off.
import { useRouter } from 'expo-router';

import { AllowAccessScreen } from '@/features/allow-access/allow-access-screen';

/** Allow access, with Done to go back. */
export default function AllowAccess() {
  const router = useRouter();
  return <AllowAccessScreen label="Done" onContinue={() => router.back()} />;
}
