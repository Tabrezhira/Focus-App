// A round dial that is turned with a finger. Each mark is one choice.
import { useRef } from 'react';
import { StyleSheet, View, type GestureResponderEvent } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

import { angleAt, dialPoint, startTurn, turnTo, type Turn } from '@/lib/rules/dial';
import { useThemeColors } from '@/theme/use-theme-colors';

const SIZE = 200;
const MIDDLE = SIZE / 2;

interface DialProps {
  label: string;
  /** The chosen mark, from 0. */
  value: number;
  count: number;
  /** The choice in words. */
  spoken: string;
  onChange: (value: number) => void;
}

/** Turning anywhere on it moves the choice. Screen readers move it with up and down. */
export function Dial({ label, value, count, spoken, onChange }: DialProps) {
  const colors = useThemeColors();
  const turn = useRef<Turn>({ angle: 0, place: 0 });
  /** The middle of the dial on the screen. */
  const middle = useRef({ x: 0, y: 0 });

  const angleOf = ({ nativeEvent }: GestureResponderEvent) =>
    angleAt(nativeEvent.pageX - middle.current.x, nativeEvent.pageY - middle.current.y);

  function follow(event: GestureResponderEvent) {
    const before = Math.round(turn.current.place);
    turn.current = turnTo(turn.current, angleOf(event), count);
    const next = Math.round(turn.current.place);
    if (next !== before) onChange(next);
  }

  const marks = Array.from({ length: count }, (_, i) => {
    const from = dialPoint(i, count, 84);
    const to = dialPoint(i, count, 92);
    return `M${MIDDLE + from.x} ${MIDDLE + from.y}L${MIDDLE + to.x} ${MIDDLE + to.y}`;
  });
  const dot = dialPoint(value, count, 52);
  return (
    <View
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      accessibilityLabel={label}
      accessibilityRole="adjustable"
      accessibilityValue={{ min: 0, max: count - 1, now: value, text: spoken }}
      accessible
      onAccessibilityAction={({ nativeEvent }) => {
        const next = value + (nativeEvent.actionName === 'increment' ? 1 : -1);
        if (next >= 0 && next < count) onChange(next);
      }}
      onMoveShouldSetResponder={() => true}
      onResponderGrant={(event) => {
        const { pageX, pageY, locationX, locationY } = event.nativeEvent;
        middle.current = { x: pageX - locationX + MIDDLE, y: pageY - locationY + MIDDLE };
        turn.current = startTurn(angleOf(event), value);
        // Without this, Android lets the page scroll away under the finger.
        return true;
      }}
      onResponderMove={follow}
      onResponderTerminationRequest={() => false}
      onStartShouldSetResponder={() => true}
      style={styles.dial}
    >
      {/* Not touchable, so the place of a touch is always measured from the dial itself. */}
      <View pointerEvents="none">
        <Svg accessible={false} height={SIZE} viewBox={`0 0 ${SIZE} ${SIZE}`} width={SIZE}>
          <Path d={marks.join('')} stroke={colors.textMuted} strokeWidth={1.5} />
          <Circle
            cx={MIDDLE}
            cy={MIDDLE}
            fill={colors.background}
            r={76}
            stroke={colors.border}
            strokeWidth={1}
          />
          <Circle cx={MIDDLE + dot.x} cy={MIDDLE + dot.y} fill={colors.accent} r={8} />
        </Svg>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({ dial: { width: SIZE, height: SIZE } });
