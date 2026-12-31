// The Suitcase: up to 4 apps that stay open during a lock.
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppIcon } from '@/components/app-icon';
import { AppText } from '@/components/app-text';
import { BottomBar } from '@/components/bottom-bar';
import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { Page } from '@/components/page';
import { TopBar } from '@/components/top-bar';
import { packedApps } from '@/lib/api/app-list';
import { MAX_APPS } from '@/lib/rules/suitcase';
import { ChooseAppsSheet } from './choose-apps-sheet';
import { useSuitcase } from './use-suitcase';

/** Shows the 4 spaces and opens the list to choose apps from. */
export function SuitcaseScreen() {
  const { packed, locked, apps, failed, readApps, add, remove } = useSuitcase();
  const [choosing, setChoosing] = useState(false);
  const loading = !apps && !failed;

  return (
    <Page bar={<BottomBar current="bags" />}>
      <TopBar />
      <View style={styles.title}>
        <AppText accessibilityRole="header" style={styles.fill} variant="title">
          The Suitcase
        </AppText>
        <AppText variant="label">{`${packed.length}/${MAX_APPS} packed`}</AppText>
      </View>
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

const styles = StyleSheet.create({
  title: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  fill: { flex: 1 },
  center: { textAlign: 'center' },
});
