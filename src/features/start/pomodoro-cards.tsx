// The cards of a Pomodoro: focus, break and the number of cycles.
import { spokenLength } from '@/lib/rules/length';
import { CYCLES, type Pomodoro, type PomodoroPart } from '@/lib/rules/pomodoro';
import { CardRows } from './card-rows';
import { ChoiceCard } from './choice-card';

const names = { focus: 'Focus', rest: 'Break' } as const;

interface PomodoroCardsProps {
  pomodoro: Pomodoro;
  /** The part that the slider changes. */
  part: PomodoroPart;
  onPart: (part: PomodoroPart) => void;
  onCycles: (cycles: number) => void;
  onNormal: () => void;
}

/** Tapping Focus or Break chooses what the slider changes. */
export function PomodoroCards({ pomodoro, part, onPart, onCycles, onNormal }: PomodoroCardsProps) {
  return (
    <CardRows
      first={(['focus', 'rest'] as const).map((one) => (
        <ChoiceCard
          big={String(pomodoro[one])}
          isChosen={one === part}
          key={one}
          onPress={() => onPart(one)}
          small={pomodoro[one] === 1 ? 'Minute' : 'Minutes'}
          spoken={`${names[one]}, ${spokenLength(pomodoro[one])}`}
          title={names[one]}
        />
      ))}
      isPomodoro
      onSwitch={onNormal}
      second={CYCLES.map((cycles) => (
        <ChoiceCard
          big={String(cycles)}
          isChosen={cycles === pomodoro.cycles}
          key={cycles}
          onPress={() => onCycles(cycles)}
          small="Cycles"
          spoken={`${cycles} cycles`}
        />
      ))}
    />
  );
}
