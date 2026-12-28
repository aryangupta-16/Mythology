import Svg, { Path } from 'react-native-svg';

const line = {
  today: 'M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',
  explore: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM15.5 8.5l-2 5-5 2 2-5z',
  prayers: 'M12 3c3 3.4 3 6 0 8.5-3-2.5-3-5.1 0-8.500zM3.5 14c5 2 12 2 17 0-.6 4-4 6-8.500 6s-7.900-2-8.500-6z',
  ask: 'M4 5h16v11H11l-5 4v-4H4z',
  me: 'M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM4 20c1-4 4-5.500 8-5.500s7 1.500 8 5.500',
  save: 'M6 4h12v16l-6-4.500L6 20z',
  share: 'M12 3v12M7.5 7.5L12 3l4.500 4.500M5 13v7h14v-7',
  back: 'M15 5l-7 7 7 7',
  next: 'M9 5l7 7-7 7',
  search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM16 16l5 5',
  check: 'M5 12.500l4.500 4.500L19 7.500',
  close: 'M6 6l12 12M18 6L6 18',
  send: 'M12 20V5M6 11l6-6 6 6',
} as const;
const solid = {
  play: 'M8 5.500v13a1 1 0 0 0 1.500.850l10.500-6.500a1 1 0 0 0 0-1.700L9.500 4.650A1 1 0 0 0 8 5.500z',
  pause: 'M7 5h2.500a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zM14.500 5H17a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1h-2.500a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z',
  saved: 'M6 3h12a1 1 0 0 1 1 1v16.500a.6.6 0 0 1-1 .5l-6-4.500L6 21a.6.6 0 0 1-1-.5V4a1 1 0 0 1 1-1z',
} as const;

export type IconName = keyof typeof line | keyof typeof solid;

export function Icon({ name, color, size = 22 }: { name: IconName; color: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      {name in solid ? (
        <Path d={solid[name as keyof typeof solid]} fill={color} />
      ) : (
        <Path d={line[name as keyof typeof line]} stroke={color} strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" />
      )}
    </Svg>
  );
}
