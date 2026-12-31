// The app's line icons, drawn like the ones in the owner's mockup.
import Svg, { Path } from 'react-native-svg';

const paths = {
  parachute: 'M3 11a9 8 0 0 1 18 0Z M3 11l9 10 9-10 M9 11l3 10 3-10',
  phone:
    'M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3 19.5 19.5 0 0 1-6-6 19.8 19.8 0 0 1-3-8.7A2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2Z',
  start: 'M12 7a7 7 0 1 0 0 14 7 7 0 0 0 0-14Z M12 14v-4 M10 3h4',
  tomato:
    'M12 8c-5-2-9 1-9 6 0 4.5 4 7.5 9 7.5s9-3 9-7.5c0-5-4-8-9-6Z M12 8V3 M12 8c-1-2-2.5-3-5-3 M12 8c1-2 2.5-3 5-3',
  bags: 'M6 8h12a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2Z M9 8V4h6v4 M9 8v12 M15 8v12',
  stats: 'M5 20v-8 M12 20V4 M19 20v-5',
  play: 'M8 5l11 7-11 7Z',
  up: 'm5 15 7-7 7 7',
  down: 'm5 9 7 7 7-7',
  routines:
    'M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z M16 2v4 M8 2v4 M3 10h18',
  tick: 'M20 6 9 17l-5-5',
  next: 'm9 18 6-6-6-6',
  back: 'm15 6-6 6 6 6',
  pen: 'M4 20l1-4L16 5l3 3L8 19Z M14 7l3 3',
  shield: 'M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6Z',
  gear: 'M12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.9 2.9l-.1-.1a1.7 1.7 0 0 0-2.8 1.2V21a2 2 0 0 1-4 0v-.1A1.7 1.7 0 0 0 7.2 19.7l-.1.1a2 2 0 1 1-2.9-2.9l.1-.1A1.7 1.7 0 0 0 3.1 14H3a2 2 0 0 1 0-4h.1a1.7 1.7 0 0 0 1.2-2.8l-.1-.1a2 2 0 1 1 2.9-2.9l.1.1A1.7 1.7 0 0 0 10 3.1V3a2 2 0 0 1 4 0v.1a1.7 1.7 0 0 0 2.8 1.2l.1-.1a2 2 0 1 1 2.9 2.9l-.1.1a1.7 1.7 0 0 0 1.2 2.8h.1a2 2 0 0 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z',
  plus: 'M12 5v14 M5 12h14',
  lock: 'M8 11V8a4 4 0 0 1 8 0v3 M7 11h10a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2Z',
  share: 'M12 15V3 M8 7l4-4 4 4 M5 12v8h14v-8',
} as const;

interface IconProps {
  name: keyof typeof paths;
  color: string;
  size?: number;
}

/** A line icon. Screen readers skip it, so the text next to it must say what it means. */
export function Icon({ name, color, size = 20 }: IconProps) {
  return (
    <Svg accessible={false} fill="none" height={size} viewBox="0 0 24 24" width={size}>
      <Path
        d={paths[name]}
        stroke={color}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
      />
    </Svg>
  );
}
