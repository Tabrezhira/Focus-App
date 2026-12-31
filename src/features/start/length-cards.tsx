// The 4 cards for choosing a length with one tap.
import { cardFor, PRESETS, shortText, spokenLength, type LengthCard } from '@/lib/rules/length';
import { CardRows } from './card-rows';
import { ChoiceCard } from './choice-card';

interface LengthCardsProps {
  minutes: number;
  onChoose: (minutes: number) => void;
  onCustom: () => void;
  onPomodoro: () => void;
}

/** 15 minutes, 45 minutes, 3 hours and Custom. */
export function LengthCards({ minutes, onChoose, onCustom, onPomodoro }: LengthCardsProps) {
  const chosen: LengthCard = cardFor(minutes);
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
  return (
    <CardRows
      first={
        <>
          {preset(PRESETS[0])}
          {preset(PRESETS[1])}
        </>
      }
      isPomodoro={false}
      onSwitch={onPomodoro}
      second={
        <>
          {preset(PRESETS[2])}
          <ChoiceCard
            big={isCustom ? shortText(minutes) : 'Custom'}
            isChosen={isCustom}
            onPress={onCustom}
            small={isCustom ? 'Custom' : 'Up to 12 hours'}
            spoken={
              isCustom
                ? `Custom length, now ${spokenLength(minutes)}`
                : 'Custom length, up to 12 hours'
            }
          />
        </>
      }
    />
  );
}
