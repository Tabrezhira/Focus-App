// The routines as tabs at the top. There are always 3 places, and an empty one adds a routine.
import { useEffect, useRef } from 'react';
import {
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
  type ScrollViewInstance,
} from 'react-native';

import { AppText } from '@/components/app-text';
import { Fill, FillText } from '@/components/fill';
import { Icon } from '@/components/icon';
import { Press } from '@/components/press';
import type { Routine } from '@/lib/api/routine-store';
import { PLACES, timesText } from '@/lib/rules/routines';
import { useLessMotion } from '@/lib/use-accessibility';
import { fonts, radius } from '@/theme/tokens';
import { useThemeColors } from '@/theme/use-theme-colors';

const GAP = 8;
/** The page's edges, left and right. */
const EDGES = 32;
/** How much of the next place is in view when there are more than fit. */
const PEEK = 36;

interface RoutineTabsProps {
  routines: Routine[];
  openId: string | null;
  /** A new one that can't be saved yet. */
  unsaved: { name: string; start: string } | null;
  onOpen: (routine: Routine) => void;
  onNew: () => void;
}

/** With 3 or more, a place to add another one follows, and they slide sideways. */
export function RoutineTabs({ routines, openId, unsaved, onOpen, onNew }: RoutineTabsProps) {
  const colors = useThemeColors();
  const lessMotion = useLessMotion();
  const hasShown = useRef(false);
  const strip = useRef<ScrollViewInstance>(null);
  const taken = routines.length + (unsaved ? 1 : 0);
  const isFull = taken >= PLACES;
  const room = useWindowDimensions().width - EDGES;
  const width = isFull
    ? (room - PLACES * GAP - PEEK) / PLACES
    : (room - (PLACES - 1) * GAP) / PLACES;
  const place = unsaved ? routines.length : routines.findIndex(({ id }) => id === openId);
  useEffect(() => {
    // One tab to the left stays in view, so it is clear that there are more.
    if (place < 0) return;
    // In place when the page opens, and gliding after that.
    const animated = hasShown.current && !lessMotion;
    strip.current?.scrollTo({ x: (place - 1) * (width + GAP), animated });
    hasShown.current = true;
  }, [place, width, lessMotion]);

  return (
    <ScrollView
      accessibilityRole="tablist"
      contentContainerStyle={styles.tabs}
      horizontal
      ref={strip}
      showsHorizontalScrollIndicator={false}
    >
      {routines.map((routine) => {
        const isOpen = routine.id === openId;
        const text = {
          isOn: isOpen,
          colors: [colors.text, colors.background] as [string, string],
        };
        return (
          <Press
            accessibilityLabel={`${routine.name}, ${timesText(routine)}, ${routine.isActive ? 'on' : 'off'}`}
            accessibilityRole="tab"
            accessibilityState={{ selected: isOpen }}
            key={routine.id}
            onPress={() => onOpen(routine)}
            style={[styles.tab, { width, backgroundColor: colors.card }]}
          >
            <Fill color={colors.text} isOn={isOpen} style={styles.corners} />
            <FillText {...text} maxFontSizeMultiplier={1.3} numberOfLines={1}>
              {routine.name}
            </FillText>
            <FillText {...text} maxFontSizeMultiplier={1.3} style={styles.time}>
              {routine.isActive ? routine.start : 'Off'}
            </FillText>
          </Press>
        );
      })}
      {unsaved ? (
        <View
          accessibilityLabel={`${unsaved.name}, not saved yet`}
          accessibilityRole="tab"
          accessibilityState={{ selected: true }}
          accessible
          style={[styles.tab, { width, backgroundColor: colors.text }]}
        >
          <AppText
            maxFontSizeMultiplier={1.3}
            numberOfLines={1}
            style={{ color: colors.background }}
          >
            {unsaved.name}
          </AppText>
          <AppText maxFontSizeMultiplier={1.3} style={[styles.time, { color: colors.background }]}>
            {unsaved.start}
          </AppText>
        </View>
      ) : null}
      {Array.from({ length: Math.max(1, PLACES - taken) }, (_, i) => (
        <Press
          accessibilityLabel="New routine"
          accessibilityRole="button"
          key={`empty-${i}`}
          onPress={onNew}
          style={[styles.tab, styles.empty, { width, backgroundColor: colors.card }]}
        >
          <Icon color={colors.textMuted} name="plus" size={22} />
        </Press>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  tabs: { gap: GAP },
  tab: {
    minHeight: 68,
    justifyContent: 'center',
    gap: 2,
    paddingHorizontal: 12,
    borderRadius: radius.card,
  },
  corners: { borderRadius: radius.card },
  time: { fontFamily: fonts.mono, fontSize: 16, fontWeight: '700' },
  empty: { alignItems: 'center' },
});
