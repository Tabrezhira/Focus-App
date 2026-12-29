// The app's line icons, drawn like the ones in the owner's mockup.
import Svg, { Path } from 'react-native-svg';

const paths = {
  parachute: 'M22 12a10 10 0 0 0-20 0Z M12 2v20 M4 12l8 10 8-10',
  phone:
    'M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3 19.5 19.5 0 0 1-6-6 19.8 19.8 0 0 1-3-8.7A2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2Z',
  tick: 'M20 6 9 17l-5-5',
  next: 'm9 18 6-6-6-6',
  broken: 'M6 6l12 12 M18 6 6 18',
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
