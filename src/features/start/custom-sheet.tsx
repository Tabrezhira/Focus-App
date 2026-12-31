// The sheet for any length up to 12 hours, with one ruler for hours and one for minutes.
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { PixelText } from '@/components/pixel-text';
import { Ruler } from '@/components/ruler';
import { Sheet } from '@/components/sheet';
import { click } from '@/lib/click';
import { clockText, customLength, MAX_MINUTES, spokenLength } from '@/lib/rules/length';

const MAX_HOURS = MAX_MINUTES / 60;

interface CustomSheetProps {
  /** The length it opens with. */
  minutes: number;
  onChoose: (minutes: number) => void;
  onClose: () => void;
}

/** Shown only while it is open, so it always starts with the length on the page. */
export function CustomSheet({ minutes, onChoose, onClose }: CustomSheetProps) {
  const [hours, setHours] = useState(Math.floor(minutes / 60));
  const [chosenMinutes, setChosenMinutes] = useState(minutes % 60);
  // 12 hours is the longest, so there are no minutes on top. They come back with fewer hours.
  const isLongest = hours === MAX_HOURS;
  const rest = isLongest ? 0 : chosenMinutes;
  const length = customLength(hours, rest);
  const [jumps, setJumps] = useState(0);

  function changeHours(wanted: number) {
    const next = Math.min(MAX_HOURS, Math.max(0, wanted));
    setHours(next);
    if (next !== hours) click(false);
    if ((next === MAX_HOURS) !== isLongest) setJumps((before) => before + 1);
  }

  function changeMinutes(wanted: number) {
    if (isLongest) return;
    const next = Math.min(59, Math.max(0, wanted));
    setChosenMinutes(next);
    if (next !== rest) click(next % 15 === 0);
  }

  return (
    <Sheet onClose={onClose} tall title="Custom length" visible>
      <View style={styles.clock}>
        <PixelText
          label={length === null ? 'No length yet' : spokenLength(length)}
          square={13}
          text={clockText(hours * 60 + rest)}
        />
      </View>
      <View style={styles.rulers}>
        <View style={styles.column}>
          <AppText importantForAccessibility="no" style={styles.center} variant="strong">
            Hours
          </AppText>
          <Ruler
            jumps={0}
            label="Hours"
            longEvery={3}
            max={MAX_HOURS}
            min={0}
            onChange={changeHours}
            spoken={`${hours} hours`}
            value={hours}
          />
        </View>
        <View style={styles.column}>
          <AppText importantForAccessibility="no" style={styles.center} variant="strong">
            Minutes
          </AppText>
          <Ruler
            jumps={jumps}
            label="Minutes"
            lastLine={59}
            longEvery={15}
            max={isLongest ? 0 : 59}
            min={0}
            onChange={changeMinutes}
            spoken={`${rest} minutes`}
            value={rest}
          />
        </View>
      </View>
      <Button
        disabled={length === null}
        kind="dark"
        label="Use this length"
        onPress={() => {
          if (length !== null) onChoose(length);
        }}
      />
    </Sheet>
  );
}

const styles = StyleSheet.create({
  clock: { alignItems: 'center', paddingVertical: 12 },
  rulers: { flex: 1, flexDirection: 'row', gap: 12 },
  column: { flex: 1, gap: 8 },
  center: { textAlign: 'center' },
});
