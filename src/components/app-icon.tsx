// The icon of an app installed on the phone.
import { useEffect, useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';

import { getAppIcon } from '@/lib/api/apps';
import { radius } from '@/theme/tokens';
import { useThemeColors } from '@/theme/use-theme-colors';

// Icons rarely change, so each one is read once while the app is open.
const known = new Map<string, string>();

/** An app's icon, with a plain square until it is read. */
export function AppIcon({ app }: { app: string }) {
  const colors = useThemeColors();
  const [icon, setIcon] = useState(() => known.get(app));

  useEffect(() => {
    if (icon) return;
    let shown = true;
    getAppIcon(app)
      .then((uri) => {
        known.set(app, uri);
        if (shown) setIcon(uri);
      })
      // Without an icon, the app's name is still there.
      .catch(() => undefined);
    return () => {
      shown = false;
    };
  }, [app, icon]);

  return icon ? (
    // Android fades pictures in, also each time a page comes back.
    <Image accessible={false} fadeDuration={0} source={{ uri: icon }} style={styles.icon} />
  ) : (
    <View style={[styles.icon, { backgroundColor: colors.cardAlt }]} />
  );
}

const styles = StyleSheet.create({ icon: { width: 36, height: 36, borderRadius: radius.small } });
