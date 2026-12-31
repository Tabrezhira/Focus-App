// The cards of a Pomodoro: focus, break and the number of cycles.
import { Animated, StyleSheet } from 'react-native';

import { spokenLength } from '@/lib/rules/length';
import { CYCLES, type Pomodoro, type PomodoroPart } from '@/lib/rules/pomodoro';
import { ChoiceCard } from './choice-card';

const names = { focus: 'Focus', rest: 'Break' } as const;

/** How far the cards of the second row come out from behind the two wide ones. */
const COMES_OUT = 16;

interface PomodoroCardsProps {
  row: 'first' | 'second';
  pomodoro: Pomodoro;
  /** The part that the slider changes. */
  part: PomodoroPart;
  /** From 0, a normal lock, to 1, a Pomodoro. */
  turn: Animated.Value;
  onPart: (part: PomodoroPart) => void;
  onCycles: (cycles: number) => void;
}

/** Tapping Focus or Break chooses what the slider changes. Each wide card below splits into two cycles cards. */
export function PomodoroCards(props: PomodoroCardsProps) {
  const { row, pomodoro, part, turn, onPart, onCycles } = props;
  if (row === 'first') {
    return (['focus', 'rest'] as const).map((one) => (
      <ChoiceCard
        big={String(pomodoro[one])}
        isChosen={one === part}
        key={one}
        onPress={() => onPart(one)}
        small={pomodoro[one] === 1 ? 'Minute' : 'Minutes'}
        spoken={`${names[one]}, ${spokenLength(pomodoro[one])}`}
        title={names[one]}
      />
    ));
  }
  return CYCLES.map((cycles, i) => {
    const from = i % 2 === 0 ? COMES_OUT : -COMES_OUT;
    const translateX = turn.interpolate({ inputRange: [0, 1], outputRange: [from, 0] });
    return (
      <Animated.View key={cycles} style={[styles.card, { transform: [{ translateX }] }]}>
        <ChoiceCard
          big={String(cycles)}
          isChosen={cycles === pomodoro.cycles}
          onPress={() => onCycles(cycles)}
          small="Cycles"
          spoken={`${cycles} cycles`}
        />
      </Animated.View>
    );
  });
}

const styles = StyleSheet.create({ card: { flex: 1 } });
