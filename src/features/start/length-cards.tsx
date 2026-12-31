// The 4 cards for choosing a length with one tap.
import { cardFor, PRESETS, shortText, spokenLength } from '@/lib/rules/length';
import { ChoiceCard } from './choice-card';

interface LengthCardsProps {
  row: 'first' | 'second';
  minutes: number;
  onChoose: (minutes: number) => void;
  onCustom: () => void;
}

/** 15 and 45 minutes in the first row, 3 hours and Custom in the second. */
export function LengthCards({ row, minutes, onChoose, onCustom }: LengthCardsProps) {
  const chosen = cardFor(minutes);
  const isCustom = chosen === 'custom';
  const preset = (length: (typeof PRESETS)[number]) => (
    <ChoiceCard
      big={String(length < 60 ? length : length / 60)}
      isChosen={length === chosen}
      onPress={() => onChoose(length)}
      small={length < 60 ? 'Minutes' : 'Hours'}
      spoken={spokenLength(length)}
    />
  );
  if (row === 'first') {
    return (
      <>
        {preset(PRESETS[0])}
        {preset(PRESETS[1])}
      </>
    );
  }
  return (
    <>
      {preset(PRESETS[2])}
      <ChoiceCard
        big={isCustom ? shortText(minutes) : 'Custom'}
        isChosen={isCustom}
        onPress={onCustom}
        small={isCustom ? 'Custom' : 'Up to 12 hours'}
        spoken={
          isCustom ? `Custom length, now ${spokenLength(minutes)}` : 'Custom length, up to 12 hours'
        }
      />
    </>
  );
}
