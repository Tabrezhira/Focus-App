// Batch 0 only: proves that blocking works on the owner's phone. Removed in Batch 1.
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  endTestLock,
  getLockStatus,
  getPermissions,
  openPermissionSettings,
  startLock,
  type LockPermission,
} from '@/lib/api/lock';
import { formatRemaining } from '@/lib/api/lock-status';
import { radius, textSizes, type ThemeColors } from '@/theme/tokens';
import { useThemeColors } from '@/theme/use-theme-colors';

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

const TEST_LENGTHS = [2, 30];

function ActionButton(props: {
  label: string;
  colors: ThemeColors;
  onPress: () => void;
  disabled?: boolean;
}) {
  const { label, colors, onPress, disabled = false } = props;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={[styles.button, { backgroundColor: disabled ? colors.cardAlt : colors.accent }]}
    >
      <Text style={[styles.buttonText, { color: disabled ? colors.textMuted : colors.onAccent }]}>
        {label}
      </Text>
    </Pressable>
  );
}

/** Lets the owner turn on the permissions, start a short lock and read how well it held. */
export function BlockingTestScreen() {
  const colors = useThemeColors();
  const [permissions, setPermissions] = useState(getPermissions);
  const [status, setStatus] = useState(getLockStatus);
  const [error, setError] = useState('');

  useEffect(() => {
    // Permissions change outside the app, so both are read again every second.
    const timer = setInterval(() => {
      setPermissions(getPermissions());
      setStatus(getLockStatus());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const ready = Object.values(permissions).every(Boolean);

  function run(action: () => void) {
    try {
      action();
      setError('');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong');
    }
    setStatus(getLockStatus());
  }

  const text = { color: colors.text };
  const muted = { color: colors.textMuted };

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={[styles.title, text]}>Blocking test</Text>
        <Text style={[styles.body, muted]}>
          Turn on each step, start a lock, then try opening other apps.
        </Text>

        {STEPS.map(({ name, title, why }) => (
          <View
            key={name}
            style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}
          >
            <View style={styles.cardText}>
              <Text style={[styles.strong, text]}>{title}</Text>
              <Text style={[styles.body, muted]}>{why}</Text>
            </View>
            {permissions[name] ? (
              <Text style={[styles.strong, text]}>On</Text>
            ) : (
              <ActionButton
                colors={colors}
                label="Turn on"
                onPress={() => run(() => openPermissionSettings(name))}
              />
            )}
          </View>
        ))}

        {status.id !== null ? (
          <>
            <Text accessibilityRole="timer" style={[styles.timer, text]}>
              {formatRemaining(status.remainingMs)}
            </Text>
            <ActionButton colors={colors} label="End test lock" onPress={() => run(endTestLock)} />
          </>
        ) : (
          TEST_LENGTHS.map((minutes) => (
            <ActionButton
              key={minutes}
              colors={colors}
              disabled={!ready}
              label={`Lock for ${minutes} minutes`}
              onPress={() => run(() => startLock(String(Date.now()), minutes, []))}
            />
          ))
        )}
        {error !== '' && <Text style={[styles.body, text]}>{error}</Text>}

        <Text style={[styles.strong, text]}>Last test</Text>
        <Text style={[styles.body, text]}>Blocked apps covered: {status.blocksShown}</Text>
        <Text style={[styles.body, text]}>Service starts: {status.serviceStarts}</Text>
        <Text style={[styles.body, text]}>
          Longest gap between checks: {(status.longestGapMs / 1000).toFixed(1)} s
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { padding: 20, gap: 12 },
  title: { fontSize: textSizes.title, fontWeight: '700' },
  strong: { fontSize: textSizes.bodyLarge, fontWeight: '600' },
  body: { fontSize: textSizes.body },
  timer: { fontSize: textSizes.timer, fontWeight: '700', textAlign: 'center' },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 16,
    borderWidth: 1,
    borderRadius: radius.card,
  },
  cardText: { flex: 1 },
  button: {
    minHeight: 48,
    paddingHorizontal: 16,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: radius.button,
  },
  buttonText: { fontSize: textSizes.bodyLarge, fontWeight: '600' },
});
