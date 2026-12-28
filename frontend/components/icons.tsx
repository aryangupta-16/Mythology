import Svg, { Circle, G, Line, Path, Rect } from 'react-native-svg';

/**
 * A small, hand-authored line-icon family. One visual language (round caps,
 * 1.6px strokes, geometric construction) across navigation, actions and the
 * eight category seals — deliberately replacing stock icon-pack glyphs that
 * make an interface read generic.
 */
export type IconName =
  | 'compass'
  | 'search'
  | 'chat'
  | 'bookmark'
  | 'settings'
  | 'close'
  | 'arrowRight'
  | 'arrowUp'
  | 'plusCircle'
  | 'stop'
  | 'volume'
  | 'refresh'
  | 'trash'
  | 'clock'
  | 'branch'
  | 'leaf'
  | 'book'
  | 'sun'
  | 'diya'
  | 'lotus'
  | 'yantra'
  | 'scroll'
  | 'feather'
  | 'temple'
  | 'spark'
  | 'alert'
  | 'info'
  | 'cloudOff'
  | 'cloud'
  | 'fingerprint'
  | 'dot';

/** Category seal glyphs — one distinct mark per node type. */
export const ICON_FOR_TYPE: Record<string, IconName> = {
  deity: 'sun',
  story: 'book',
  festival: 'diya',
  practice: 'lotus',
  concept: 'yantra',
  text: 'scroll',
  verse: 'feather',
  temple: 'temple',
};

export const iconForType = (type: string): IconName => ICON_FOR_TYPE[type] ?? 'spark';

interface Props {
  name: IconName;
  size?: number;
  color?: string;
  strokeWidth?: number;
  style?: any;
}

export default function AppIcon({ name, size = 20, color = '#F3EEE3', strokeWidth = 1.6, style }: Props) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" accessible={false} style={style}>
      <G fill="none" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
        {shape(name, color)}
      </G>
    </Svg>
  );
}

function shape(name: IconName, color: string) {
  switch (name) {
    case 'compass':
      return (
        <>
          <Circle cx={12} cy={12} r={9} />
          <Path d="M15.4 8.6l-2.2 5.2-5.2 2.2 2.2-5.2z" />
        </>
      );
    case 'search':
      return (
        <>
          <Circle cx={10.5} cy={10.5} r={6.5} />
          <Line x1={15.5} y1={15.5} x2={20} y2={20} />
        </>
      );
    case 'chat':
      return (
        <Path d="M5 4.5h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-7l-4.5 3.5V16.5H5a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2z" />
      );
    case 'bookmark':
      return <Path d="M6.5 3.5h11a1 1 0 0 1 1 1V21l-6.5-4.3L5.5 21V4.5a1 1 0 0 1 1-1z" />;
    case 'settings':
      return (
        <>
          <Line x1={4} y1={7.5} x2={20} y2={7.5} />
          <Circle cx={9} cy={7.5} r={2.3} />
          <Line x1={4} y1={16.5} x2={20} y2={16.5} />
          <Circle cx={15} cy={16.5} r={2.3} />
        </>
      );
    case 'close':
      return (
        <>
          <Line x1={6} y1={6} x2={18} y2={18} />
          <Line x1={18} y1={6} x2={6} y2={18} />
        </>
      );
    case 'arrowRight':
      return (
        <>
          <Line x1={4} y1={12} x2={19} y2={12} />
          <Path d="M13.5 6.5 19 12l-5.5 5.5" />
        </>
      );
    case 'arrowUp':
      return (
        <>
          <Line x1={12} y1={20} x2={12} y2={5} />
          <Path d="M6.5 10.5 12 5l5.5 5.5" />
        </>
      );
    case 'plusCircle':
      return (
        <>
          <Circle cx={12} cy={12} r={9} />
          <Line x1={12} y1={8} x2={12} y2={16} />
          <Line x1={8} y1={12} x2={16} y2={12} />
        </>
      );
    case 'stop':
      return <Rect x={7} y={7} width={10} height={10} rx={2} fill={color} stroke="none" />;
    case 'volume':
      return (
        <>
          <Path d="M4 9.5h3L11 6v12l-4-3.5H4z" />
          <Path d="M14.5 9a4 4 0 0 1 0 6" />
          <Path d="M17 6.5a7.5 7.5 0 0 1 0 11" />
        </>
      );
    case 'refresh':
      return (
        <>
          <Path d="M20 12a8 8 0 1 1-2.4-5.7" />
          <Path d="M20 4.5V10h-5.5" />
        </>
      );
    case 'trash':
      return (
        <>
          <Line x1={4} y1={7} x2={20} y2={7} />
          <Path d="M9 7V5h6v2" />
          <Path d="M6.5 7l1 13h9l1-13" />
          <Line x1={10} y1={11} x2={10} y2={16.5} />
          <Line x1={14} y1={11} x2={14} y2={16.5} />
        </>
      );
    case 'clock':
      return (
        <>
          <Circle cx={12} cy={12} r={9} />
          <Path d="M12 7v5l3.2 2" />
        </>
      );
    case 'branch':
      return (
        <>
          <Circle cx={6.5} cy={5.5} r={2} />
          <Circle cx={6.5} cy={18.5} r={2} />
          <Circle cx={17.5} cy={7.5} r={2} />
          <Path d="M6.5 7.5v9" />
          <Path d="M17.5 9.5v1a4 4 0 0 1-4 4H6.5" />
        </>
      );
    case 'leaf':
      return (
        <>
          <Path d="M5 19C5 10 11 5 20 5c0 9-5 15-14 15z" />
          <Path d="M5 19c3-3.5 6.5-5.5 10-6.5" />
        </>
      );
    case 'book':
      return (
        <>
          <Path d="M12 6.5C10 5 7 4.5 4 5v13c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5V5c-3-.5-6 0-8 1.5z" />
          <Line x1={12} y1={6.5} x2={12} y2={19.5} />
        </>
      );
    case 'sun':
      return (
        <>
          <Circle cx={12} cy={12} r={4.2} />
          <Line x1={12} y1={5.5} x2={12} y2={2.5} />
          <Line x1={12} y1={18.5} x2={12} y2={21.5} />
          <Line x1={5.5} y1={12} x2={2.5} y2={12} />
          <Line x1={18.5} y1={12} x2={21.5} y2={12} />
          <Line x1={16.6} y1={7.4} x2={18.7} y2={5.3} />
          <Line x1={7.4} y1={16.6} x2={5.3} y2={18.7} />
          <Line x1={7.4} y1={7.4} x2={5.3} y2={5.3} />
          <Line x1={16.6} y1={16.6} x2={18.7} y2={18.7} />
        </>
      );
    case 'diya':
      return (
        <>
          <Path d="M12 3.5c2.2 3 3.4 4.7 3.4 6.5a3.4 3.4 0 0 1-6.8 0c0-1.8 1.2-3.5 3.4-6.5z" />
          <Path d="M4.5 14.5h15c0 3.3-3.4 6-7.5 6s-7.5-2.7-7.5-6z" />
        </>
      );
    case 'lotus':
      return (
        <Path d="M12 20c-4.8 0-7.8-3.3-7.8-6.6 2.4 0 4 1 5.1 2.6C8.2 11 9.4 7 12 4c2.6 3 3.8 7 2.7 12 1.1-1.6 2.7-2.6 5.1-2.6C19.8 16.7 16.8 20 12 20z" />
      );
    case 'yantra':
      return (
        <>
          <Path d="M12 4l7.5 13h-15z" />
          <Path d="M12 20L4.5 7h15z" />
          <Circle cx={12} cy={12} r={1.4} />
        </>
      );
    case 'scroll':
      return (
        <>
          <Rect x={5} y={4.5} width={14} height={15} rx={2.5} />
          <Line x1={8.5} y1={9} x2={15.5} y2={9} />
          <Line x1={8.5} y1={12} x2={15.5} y2={12} />
          <Line x1={8.5} y1={15} x2={13} y2={15} />
        </>
      );
    case 'feather':
      return (
        <>
          <Path d="M19 5c-5.5 0-10 4.2-11 10l-1.5 4 2.5-1.2C15 17 19 12.5 19 5z" />
          <Line x1={5.5} y1={18.5} x2={13} y2={11} />
        </>
      );
    case 'temple':
      return (
        <>
          <Path d="M3.5 20h17" />
          <Path d="M5.5 20V10" />
          <Path d="M18.5 20V10" />
          <Path d="M3.5 10L12 4l8.5 6" />
          <Path d="M9 20v-6h6v6" />
        </>
      );
    case 'spark':
      return (
        <>
          <Path d="M12 3.5l1.7 5 5 1.7-5 1.7L12 17l-1.7-5.1-5-1.7 5-1.7z" />
          <Circle cx={18.5} cy={18.5} r={1.2} fill={color} stroke="none" />
        </>
      );
    case 'alert':
      return (
        <>
          <Circle cx={12} cy={12} r={9} />
          <Line x1={12} y1={7} x2={12} y2={13} />
          <Circle cx={12} cy={16.5} r={0.9} fill={color} stroke="none" />
        </>
      );
    case 'info':
      return (
        <>
          <Circle cx={12} cy={12} r={9} />
          <Line x1={12} y1={10.5} x2={12} y2={16} />
          <Circle cx={12} cy={7.5} r={0.9} fill={color} stroke="none" />
        </>
      );
    case 'cloudOff':
      return (
        <>
          <Path d="M7 18h10a3.5 3.5 0 0 0 .4-7A5 5 0 0 0 8 9.6 3.5 3.5 0 0 0 7 18z" />
          <Line x1={4} y1={4} x2={20} y2={20} />
        </>
      );
    case 'cloud':
      return <Path d="M7 18h10a3.5 3.5 0 0 0 .4-7A5 5 0 0 0 8 9.6 3.5 3.5 0 0 0 7 18z" />;
    case 'fingerprint':
      return (
        <>
          <Path d="M8.5 19.5c-1.3-1.4-2-3.1-2-5A5.5 5.5 0 0 1 12 9a5.5 5.5 0 0 1 5.5 5.5c0 1.9-.7 3.6-2 5" />
          <Path d="M5.5 17.5A9 9 0 0 1 4.5 12 7.5 7.5 0 0 1 12 4.5 7.5 7.5 0 0 1 19.5 12c0 2-.5 3.9-1 5.5" />
          <Path d="M12 13a1.5 1.5 0 0 1 1.5 1.5c0 1-.3 2-.9 2.9" />
        </>
      );
    case 'dot':
      return <Circle cx={12} cy={12} r={3} fill={color} stroke="none" />;
    default:
      return <Circle cx={12} cy={12} r={9} />;
  }
}