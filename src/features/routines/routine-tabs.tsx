// The routines as folder tabs on their card. There are always 3 places, and an empty one adds a routine.
import { useEffect, useRef, type ReactNode } from 'react';
import {
  Animated,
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
import { useMotion } from '@/lib/use-motion';
import { radius } from '@/theme/tokens';
import { useThemeColors } from '@/theme/use-theme-colors';
import { SWITCH_WIDTH } from './routine-switch';

const GAP = 6;
/** The page's edges, and the switch beside the tabs. */
const BESIDE = 32 + SWITCH_WIDTH + 8;
/** How much of the next place is in view when there are more than fit. */
const PEEK = 22;
/** How much higher the open one is. The others go on below the edge, where the card begins. */
const RAISED = 10;

interface RoutineTabsProps {
  routines: Routine[];
  openId: string | null;
  /** A new one that can't be saved yet. */
  unsaved: { name: string; start: string } | null;
  /** Also for the one that is open already, which then changes its name. */
  onOpen: (routine: Routine) => void;
  onNew: () => void;
  /** Changes the name of the unsaved one. */
  onName: () => void;
}

/** One place. It rises when it is opened. */
function Tab({ isOpen, width, children }: { isOpen: boolean; width: number; children: ReactNode }) {
  const translateY = useMotion(isOpen ? 0 : RAISED);
  return <Animated.View style={{ width, transform: [{ translateY }] }}>{children}</Animated.View>;
}

/** With 3 or more, a place to add another one follows, and they slide sideways. */
export function RoutineTabs({
  routines,
  openId,
  unsaved,
  onOpen,
  onNew,
  onName,
}: RoutineTabsProps) {
  const colors = useThemeColors();
  const lessMotion = useLessMotion();
  const hasShown = useRef(false);
  const strip = useRef<ScrollViewInstance>(null);
  const taken = routines.length + (unsaved ? 1 : 0);
  const isFull = taken >= PLACES;
  const room = useWindowDimensions().width - BESIDE;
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
      style={styles.strip}
    >
      {routines.map((routine) => {
        const isOpen = routine.id === openId;
        const text = {
          isOn: isOpen,
          colors: [colors.textMuted, colors.text] as [string, string],
          maxFontSizeMultiplier: 1.3,
        };
        return (
          <Tab isOpen={isOpen} key={routine.id} width={width}>
            <Press
              accessibilityHint={isOpen ? 'Changes the name or deletes the routine' : undefined}
              accessibilityLabel={`${routine.name}, ${timesText(routine)}, ${routine.isActive ? 'on' : 'off'}`}
              accessibilityRole="tab"
              accessibilityState={{ selected: isOpen }}
              onPress={() => onOpen(routine)}
              sink={1}
              style={[styles.tab, { backgroundColor: colors.cardAlt }]}
            >
              <Fill color={colors.card} isOn={isOpen} style={styles.corners} />
              <FillText {...text} numberOfLines={1} style={styles.name}>
                {routine.name}
              </FillText>
              <FillText {...text} maxFontSizeMultiplier={1.1} numberOfLines={1} style={styles.time}>
                {routine.start}
              </FillText>
              <View style={styles.mark}>
                {isOpen ? (
                  <Icon color={colors.textMuted} name="pen" size={14} />
                ) : (
                  <View
                    style={[
                      styles.line,
                      routine.isActive
                        ? { backgroundColor: colors.accent }
                        : [styles.off, { backgroundColor: colors.textMuted }],
                    ]}
                  />
                )}
              </View>
            </Press>
          </Tab>
        );
      })}
      {unsaved ? (
        <Tab isOpen width={width}>
          <Press
            accessibilityHint="Changes the name"
            accessibilityLabel={`${unsaved.name}, not saved yet`}
            accessibilityRole="tab"
            accessibilityState={{ selected: true }}
            onPress={onName}
            sink={1}
            style={[styles.tab, { backgroundColor: colors.card }]}
          >
            <AppText maxFontSizeMultiplier={1.3} numberOfLines={1} style={styles.name}>
              {unsaved.name}
            </AppText>
            <AppText maxFontSizeMultiplier={1.1} numberOfLines={1} style={styles.time}>
              {unsaved.start}
            </AppText>
            <View style={styles.mark}>
              <Icon color={colors.textMuted} name="pen" size={14} />
            </View>
          </Press>
        </Tab>
      ) : null}
      {Array.from({ length: Math.max(1, PLACES - taken) }, (_, i) => (
        <Tab isOpen={false} key={`empty-${i}`} width={width}>
          <Press
            accessibilityLabel="New routine"
            accessibilityRole="button"
            onPress={onNew}
            sink={1}
            style={[styles.tab, { backgroundColor: colors.cardAlt }]}
          >
            <Icon color={colors.textMuted} name="plus" size={22} />
          </Press>
        </Tab>
      ))}
    </ScrollView>
  );
}

const corners = { borderTopLeftRadius: radius.button, borderTopRightRadius: radius.button };
const styles = StyleSheet.create({
  strip: { flex: 1 },
  tabs: { gap: GAP },
  tab: {
    flexGrow: 1,
    minHeight: 96,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingTop: 10,
    // The lowest part of the others is below the edge.
    paddingBottom: RAISED + 6,
    paddingHorizontal: 4,
    ...corners,
  },
  corners,
  name: { fontSize: 12 },
  time: { fontSize: 18 },
  mark: { height: 14, justifyContent: 'center' },
  // A long line is on, a dot is off.
  line: { width: 36, height: 3, borderRadius: 2 },
  off: { width: 6, height: 6, borderRadius: 3 },
});
