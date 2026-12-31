// The 3 bags: up to 6 apps each that stay open during a lock. The open bag is the one a lock uses.
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { AppIcon } from '@/components/app-icon';
import { AppText } from '@/components/app-text';
import { BottomBar } from '@/components/bottom-bar';
import { Build } from '@/components/build';
import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { Fade } from '@/components/fade';
import { Fill, FillText } from '@/components/fill';
import { Icon } from '@/components/icon';
import { Page } from '@/components/page';
import { PageSlide } from '@/components/page-slide';
import { Press } from '@/components/press';
import { TopBar } from '@/components/top-bar';
import { TopCard } from '@/components/top-card';
import { getSessions } from '@/lib/api/sessions';
import { BAGS, MAX_APPS } from '@/lib/rules/bags';
import { DAYS_TO_EARN, MAX_HELD } from '@/lib/rules/parachutes';
import { useWhenOpened } from '@/lib/use-when-opened';
import { radius, TOUCH_SIZE } from '@/theme/tokens';
import { useThemeColors } from '@/theme/use-theme-colors';
import { ChooseAppsSheet } from './choose-apps-sheet';
import { useBags } from './use-bags';

const readParachutes = () => getSessions().parachutes();

/** A suitcase made of blocks, like the big numbers. */
function BagDrawing({ color }: { color: string }) {
  return (
    <Svg accessible={false} height={62} viewBox="0 0 58 50" width={72}>
      <Path
        d="M0 12h16v36H0zM42 12h16v36H42zM20 0h18v48H20zM24 4v4h10V4z"
        fill={color}
        fillRule="evenodd"
      />
    </Svg>
  );
}

/** How many parachutes there are, and how many days are needed for the next one. */
function ParachuteCards() {
  const colors = useThemeColors();
  const [{ held, daysToNext }, setParachutes] = useState(readParachutes);
  useFocusEffect(useCallback(() => setParachutes(readParachutes()), []));
  useWhenOpened(() => setParachutes(readParachutes()));
  const isFull = held >= MAX_HELD;
  const days = daysToNext === 1 ? '1 day' : `${daysToNext} days`;
  return (
    <View style={styles.row}>
      <Card accessible style={styles.info}>
        <Icon color={colors.text} name="parachute" size={30} />
        <AppText maxFontSizeMultiplier={1.3} variant="title">{`${held} of ${MAX_HELD}`}</AppText>
        <AppText muted style={styles.center}>
          Parachutes
        </AppText>
      </Card>
      <Card accessible style={styles.info}>
        <View style={styles.days}>
          {Array.from({ length: DAYS_TO_EARN }, (_, i) => (
            <View
              key={i}
              style={[
                styles.day,
                {
                  backgroundColor:
                    isFull || i < DAYS_TO_EARN - daysToNext ? colors.accent : colors.border,
                },
              ]}
            />
          ))}
        </View>
        <AppText maxFontSizeMultiplier={1.3} variant="title">
          {isFull ? 'All 3' : days}
        </AppText>
        <AppText muted style={styles.center}>
          {isFull ? 'You can hold no more' : 'until the next one'}
        </AppText>
      </Card>
    </View>
  );
}

/** Shows one bag at a time, and opens the list to choose apps from. */
export function BagsScreen() {
  const colors = useThemeColors();
  const { chosen, packed, locked, apps, failed, readApps, choose, add, remove } = useBags();
  const [choosing, setChoosing] = useState(false);
  const loading = !apps && !failed;
  const nameOf = (id: string) => apps?.find((app) => app.id === id)?.name ?? '';

  return (
    <Page isClear page="bags" bar={<BottomBar current="bags" />}>
      <TopBar />
      <TopCard page="bags" style={styles.drawings}>
        {BAGS.map((bag) => (
          // The tabs below do the same and have names, so a screen reader skips these.
          <Pressable
            accessible={false}
            disabled={locked}
            importantForAccessibility="no-hide-descendants"
            key={bag}
            onPress={() => choose(bag)}
          >
            <Build columns={9} page="bags" rows={8}>
              <BagDrawing color={bag === chosen ? colors.accent : colors.text} />
            </Build>
          </Pressable>
        ))}
      </TopCard>

      <PageSlide page="bags" style={styles.lower}>
        <Card style={styles.bag}>
          <View accessibilityRole="tablist" style={styles.tabs}>
            {BAGS.map((bag) => {
              const isChosen = bag === chosen;
              return (
                <Press
                  accessibilityLabel={`Bag ${bag}`}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: isChosen, disabled: locked }}
                  disabled={locked}
                  key={bag}
                  onPress={() => choose(bag)}
                  style={[styles.tab, { backgroundColor: colors.background }]}
                >
                  <Fill color={colors.accent} isOn={isChosen} style={styles.corners} />
                  <FillText
                    colors={[colors.text, colors.onAccent]}
                    isOn={isChosen}
                    maxFontSizeMultiplier={1.3}
                    variant="strong"
                  >
                    {`Bag ${bag}`}
                  </FillText>
                </Press>
              );
            })}
          </View>
          <Fade change={`${chosen}`} style={styles.places}>
            {Array.from({ length: MAX_APPS }, (_, i) => {
              const app = packed[i];
              return (
                <Pressable
                  accessibilityHint="Opens the list of apps"
                  accessibilityLabel={
                    app ? nameOf(app) || 'Packed app' : `Empty place ${i + 1}, add an app`
                  }
                  accessibilityRole="button"
                  accessibilityState={{ disabled: loading || locked }}
                  disabled={loading || locked}
                  key={app ?? `empty-${i}`}
                  onPress={() => setChoosing(true)}
                  style={[styles.place, { backgroundColor: colors.background }]}
                >
                  {app ? (
                    <>
                      <AppIcon app={app} />
                      <AppText maxFontSizeMultiplier={1.3} numberOfLines={1} style={styles.name}>
                        {nameOf(app)}
                      </AppText>
                    </>
                  ) : (
                    <Icon color={colors.textMuted} name="plus" size={22} />
                  )}
                </Pressable>
              );
            })}
          </Fade>
        </Card>

        <AppText accessibilityLiveRegion="polite" muted style={styles.center}>
          {locked
            ? 'A bag can’t change during a lock.'
            : `${packed.length} of ${MAX_APPS} packed. Your next lock uses Bag ${chosen}. Phone, Clock and phone Settings always work.`}
        </AppText>
        {failed ? (
          <Card>
            <AppText accessibilityLiveRegion="polite" style={styles.fill}>
              Your apps could not be read.
            </AppText>
            <Button label="Try again" onPress={() => void readApps()} small />
          </Card>
        ) : null}
        <ParachuteCards />
      </PageSlide>

      {/* Made new each time, so the packed apps are on top when it opens. */}
      <ChooseAppsSheet
        apps={apps ?? []}
        key={`${chosen}-${choosing}`}
        onAdd={add}
        onClose={() => setChoosing(false)}
        onRemove={remove}
        packed={packed}
        title={`Bag ${chosen}`}
        visible={choosing}
      />
    </Page>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  // The whole page fits on the screen at normal text size, so it doesn't scroll.
  lower: { flexGrow: 1, gap: 12 },
  center: { textAlign: 'center' },
  drawings: { justifyContent: 'center', gap: 20 },
  bag: { flexDirection: 'column', alignItems: 'stretch', gap: 8, padding: 8, paddingHorizontal: 8 },
  tabs: { flexDirection: 'row', gap: 8 },
  tab: {
    flex: 1,
    minHeight: TOUCH_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.button,
  },
  corners: { borderRadius: radius.button },
  places: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  place: {
    // Three in a row, with the space between them.
    flexBasis: '30%',
    flexGrow: 1,
    minHeight: 80,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingHorizontal: 6,
    borderRadius: radius.button,
  },
  name: { alignSelf: 'stretch', fontSize: 12, textAlign: 'center' },
  row: { flexGrow: 1, flexDirection: 'row', gap: 8 },
  info: {
    flex: 1,
    minHeight: 100,
    flexDirection: 'column',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 8,
  },
  days: { flexDirection: 'row', gap: 4, height: 30, alignItems: 'center' },
  day: { width: 14, height: 14 },
});
