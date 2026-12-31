// The routines as tabs, with a plus for a new one.
import { useEffect, useRef } from 'react';
import { Pressable, ScrollView, StyleSheet, View, type ScrollViewInstance } from 'react-native';

import { AppText } from '@/components/app-text';
import { Icon } from '@/components/icon';
import type { Routine } from '@/lib/api/routine-store';
import { timesText } from '@/lib/rules/routines';
import { fonts, radius, TOUCH_SIZE } from '@/theme/tokens';
import { useThemeColors } from '@/theme/use-theme-colors';

const TAB_WIDTH = 112;
const GAP = 8;

interface RoutineTabsProps {
  routines: Routine[];
  /** The open one, or null for a new one that isn't saved yet. */
  openId: string | null;
  onOpen: (routine: Routine) => void;
  onNew: () => void;
}

/** Slides sideways if there are more than fit. The plus always stays in view. */
export function RoutineTabs({ routines, openId, onOpen, onNew }: RoutineTabsProps) {
  const colors = useThemeColors();
  const strip = useRef<ScrollViewInstance>(null);
  const place = routines.findIndex(({ id }) => id === openId);
  useEffect(() => {
    // One tab to the left stays in view, so it is clear that there are more.
    if (place >= 0)
      strip.current?.scrollTo({ x: (place - 1) * (TAB_WIDTH + GAP), animated: false });
  }, [place]);

  return (
    <View style={styles.row}>
      <ScrollView
        accessibilityRole="tablist"
        contentContainerStyle={styles.tabs}
        horizontal
        ref={strip}
        showsHorizontalScrollIndicator={false}
        style={styles.strip}
      >
        {routines.map((routine) => {
          const isOpen = routine.id === openId;
          const color = isOpen ? colors.background : colors.text;
          return (
            <Pressable
              accessibilityLabel={`${routine.name}, ${timesText(routine)}, ${routine.isActive ? 'on' : 'off'}`}
              accessibilityRole="tab"
              accessibilityState={{ selected: isOpen }}
              key={routine.id}
              onPress={() => onOpen(routine)}
              style={[styles.tab, { backgroundColor: isOpen ? colors.text : colors.card }]}
            >
              <AppText maxFontSizeMultiplier={1.3} numberOfLines={1} style={{ color }}>
                {routine.name}
              </AppText>
              <AppText maxFontSizeMultiplier={1.3} style={[styles.time, { color }]}>
                {routine.isActive ? routine.start : 'Off'}
              </AppText>
            </Pressable>
          );
        })}
      </ScrollView>
      <Pressable
        accessibilityLabel="New routine"
        accessibilityRole="button"
        onPress={onNew}
        style={[styles.plus, { backgroundColor: colors.card }]}
      >
        <Icon color={colors.text} name="plus" size={22} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: GAP },
  strip: { flex: 1, borderRadius: radius.card },
  tabs: { gap: GAP },
  tab: {
    width: TAB_WIDTH,
    minHeight: 68,
    justifyContent: 'center',
    gap: 2,
    paddingHorizontal: 12,
    borderRadius: radius.card,
  },
  time: { fontFamily: fonts.mono, fontSize: 16, fontWeight: '700' },
  plus: {
    width: TOUCH_SIZE + 4,
    // As high as a tab, also when there are none yet.
    minHeight: 68,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.card,
  },
});
