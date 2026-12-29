// The Suitcase: up to 4 apps that stay open during a lock.
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet } from 'react-native';

import { AppIcon } from '@/components/app-icon';
import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { Page } from '@/components/page';
import { PageTitle } from '@/components/page-title';
import { packedApps } from '@/lib/api/app-list';
import { MAX_APPS } from '@/lib/rules/suitcase';
import { ChooseAppsSheet } from './choose-apps-sheet';
import { useSuitcase } from './use-suitcase';

/** Shows the 4 spaces and opens the list to choose apps from. */
export function SuitcaseScreen() {
  const router = useRouter();
  const { packed, locked, apps, failed, readApps, add, remove } = useSuitcase();
  const [choosing, setChoosing] = useState(false);
  const loading = !apps && !failed;

  function done() {
    if (router.canGoBack()) router.back();
    else router.replace('/focus');
  }

  return (
    <Page footer={<Button kind="dark" label="Done" onPress={done} />}>
      <PageTitle detail={`${packed.length}/${MAX_APPS} packed`} title="The Suitcase" />
      <AppText muted>Pack up to 4 apps to use while locked.</AppText>

      {packedApps(apps ?? [], packed).map((app) => (
        <Card key={app.id}>
          <AppIcon app={app.id} />
          <AppText numberOfLines={2} style={styles.fill} variant="strong">
            {app.name}
          </AppText>
          <Button
            accessibilityLabel={`Remove ${app.name}`}
            disabled={locked}
            label="Remove"
            onPress={() => remove(app.id)}
            small
          />
        </Card>
      ))}
      {Array.from({ length: MAX_APPS - packed.length }, (_, i) => (
        <Card key={`empty-${i}`} kind="empty">
          <AppText muted>Empty space</AppText>
        </Card>
      ))}

      {failed ? (
        <Card>
          <AppText accessibilityLiveRegion="polite" style={styles.fill}>
            Your apps could not be read.
          </AppText>
          <Button label="Try again" onPress={() => void readApps()} small />
        </Card>
      ) : (
        <Button
          disabled={loading || locked}
          label={loading ? 'Reading your apps…' : 'Choose apps'}
          onPress={() => setChoosing(true)}
        />
      )}

      <Card kind="quiet">
        <AppText style={[styles.fill, styles.center]}>
          {locked
            ? 'The Suitcase can’t change during a lock.'
            : 'Phone calls are always allowed and do not use a space.'}
        </AppText>
      </Card>

      <ChooseAppsSheet
        apps={apps ?? []}
        onAdd={add}
        onClose={() => setChoosing(false)}
        onRemove={remove}
        packed={packed}
        visible={choosing}
      />
    </Page>
  );
}

const styles = StyleSheet.create({ fill: { flex: 1 }, center: { textAlign: 'center' } });
