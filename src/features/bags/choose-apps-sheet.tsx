// The list of installed apps, with search. Tapping an app packs or removes it.
import { useState } from 'react';
import { FlatList, Pressable, StyleSheet, TextInput, View } from 'react-native';

import { AppIcon } from '@/components/app-icon';
import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { Icon } from '@/components/icon';
import { Sheet } from '@/components/sheet';
import { searchApps, type InstalledApp } from '@/lib/api/app-list';
import { MAX_APPS } from '@/lib/rules/bags';
import { fonts, radius, textSizes, TOUCH_SIZE } from '@/theme/tokens';
import { useThemeColors } from '@/theme/use-theme-colors';

interface ChooseAppsSheetProps {
  apps: InstalledApp[];
  packed: string[];
  /** The bag's name. */
  title: string;
  visible: boolean;
  onAdd: (app: string) => boolean;
  onRemove: (app: string) => void;
  onClose: () => void;
}

function AppChoice(props: { app: InstalledApp; isPacked: boolean; onPress: () => void }) {
  const { app, isPacked, onPress } = props;
  const colors = useThemeColors();
  const box = isPacked
    ? { backgroundColor: colors.text, borderColor: colors.text }
    : { borderColor: colors.textMuted };
  return (
    <Pressable
      accessibilityLabel={app.name}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: isPacked }}
      onPress={onPress}
      style={styles.row}
    >
      <AppIcon app={app.id} />
      <AppText style={styles.name} variant="strong">
        {app.name}
      </AppText>
      <View style={[styles.box, box]}>
        {isPacked ? <Icon color={colors.background} name="tick" size={18} /> : null}
      </View>
    </Pressable>
  );
}

/** A tall sheet for choosing up to 6 apps. The ones packed when it opens come first. */
export function ChooseAppsSheet(props: ChooseAppsSheetProps) {
  const { apps, packed, title, visible, onAdd, onRemove, onClose } = props;
  const colors = useThemeColors();
  const [first] = useState(packed);
  const sorted = [
    ...apps.filter(({ id }) => first.includes(id)),
    ...apps.filter(({ id }) => !first.includes(id)),
  ];
  const [search, setSearch] = useState('');
  const [isFull, setIsFull] = useState(false);

  function toggle(app: string) {
    if (packed.includes(app)) {
      onRemove(app);
      setIsFull(false);
    } else {
      setIsFull(!onAdd(app));
    }
  }

  function close() {
    setSearch('');
    setIsFull(false);
    onClose();
  }

  return (
    <Sheet
      detail={`${packed.length}/${MAX_APPS} packed`}
      onClose={close}
      tall
      title={title}
      visible={visible}
    >
      <TextInput
        accessibilityLabel="Search apps"
        autoCorrect={false}
        cursorColor={colors.accent}
        onChangeText={setSearch}
        placeholder="Search apps"
        placeholderTextColor={colors.textMuted}
        style={[
          styles.search,
          { backgroundColor: colors.card, borderColor: colors.textMuted, color: colors.text },
        ]}
        value={search}
      />
      <FlatList
        ListEmptyComponent={<AppText muted>No app with this name.</AppText>}
        data={searchApps(sorted, search)}
        extraData={packed}
        keyExtractor={(app) => app.id}
        keyboardShouldPersistTaps="handled"
        renderItem={({ item }) => (
          <AppChoice
            app={item}
            isPacked={packed.includes(item.id)}
            onPress={() => toggle(item.id)}
          />
        )}
        style={styles.list}
      />
      {/* Below the list, so the apps don't move under the finger. */}
      {isFull ? (
        <Card
          accessibilityLiveRegion="polite"
          style={{ borderWidth: 2, borderColor: colors.accent }}
        >
          <AppText style={styles.name}>This bag is full. Remove one app to add another.</AppText>
        </Card>
      ) : null}
      <Button kind="dark" label="Done" onPress={close} />
    </Sheet>
  );
}

const styles = StyleSheet.create({
  search: {
    minHeight: TOUCH_SIZE,
    paddingHorizontal: 16,
    borderRadius: radius.button,
    borderWidth: 1,
    fontFamily: fonts.text,
    fontSize: textSizes.bodyLarge,
  },
  list: { flex: 1 },
  row: { minHeight: 60, flexDirection: 'row', alignItems: 'center', gap: 12 },
  name: { flex: 1 },
  box: {
    width: 26,
    height: 26,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.small,
    borderWidth: 2,
  },
});
