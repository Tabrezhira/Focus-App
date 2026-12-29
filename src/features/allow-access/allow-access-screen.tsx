// Asks for the 4 phone settings the lock needs. Opens again if one is turned off later.
import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { Page } from '@/components/page';
import { getSuitcase } from '@/lib/api/apps';
import { openPermissionSettings, type LockPermission } from '@/lib/api/lock';
import { allOn, pageAfterSetup } from '@/lib/rules/setup';
import { usePermissions } from './use-permissions';

const STEPS: { name: LockPermission; title: string; why: string }[] = [
  { name: 'usageAccess', title: 'Usage access', why: 'See which app is open' },
  { name: 'displayOverApps', title: 'Display over other apps', why: 'Cover blocked apps' },
  { name: 'notifications', title: 'Notifications', why: 'Show that a lock is running' },
  {
    name: 'unrestrictedBattery',
    title: 'Unrestricted battery',
    why: 'Stop the phone ending a lock',
  },
];

/** The checklist of phone settings, with Continue once all are on. */
export function AllowAccessScreen() {
  const router = useRouter();
  const permissions = usePermissions();
  const ready = allOn(permissions);

  return (
    <Page
      footer={
        <>
          <Button
            disabled={!ready}
            kind="main"
            label="Continue"
            onPress={() => router.replace(pageAfterSetup(getSuitcase().length))}
          />
          {ready ? null : (
            <AppText muted style={styles.center}>
              Available when all 4 steps are on
            </AppText>
          )}
        </>
      }
    >
      <View style={styles.intro}>
        <AppText accessibilityRole="header" style={styles.center} variant="title">
          Let Focus App block apps
        </AppText>
        <AppText muted style={styles.center}>
          Turn on each step in your phone settings.
        </AppText>
      </View>
      {STEPS.map(({ name, title, why }, i) => (
        <Card key={name} style={styles.step}>
          <View style={styles.stepText}>
            <AppText variant="strong">{`${i + 1}. ${title}`}</AppText>
            <AppText muted>{why}</AppText>
          </View>
          {permissions[name] ? (
            <AppText accessibilityLabel={`${title} is on`} variant="strong">
              ✓ On
            </AppText>
          ) : (
            <Button
              accessibilityLabel={`Turn on ${title}`}
              label="Turn on"
              onPress={() => openPermissionSettings(name)}
              small
            />
          )}
        </Card>
      ))}
      <Card kind="quiet">
        <AppText style={styles.note}>
          Your focus data stays on this phone. The app never uses the internet.
        </AppText>
      </Card>
    </Page>
  );
}

const styles = StyleSheet.create({
  intro: { gap: 8, paddingTop: 24, paddingBottom: 12 },
  center: { textAlign: 'center' },
  step: { minHeight: 76 },
  stepText: { flex: 1, gap: 4 },
  note: { flex: 1, textAlign: 'center' },
});
