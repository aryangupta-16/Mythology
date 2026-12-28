import { useColorScheme, useWindowDimensions } from 'react-native';
import { useApp } from './store';

export type Blob = { x: number; y: number; r: number; color: string; opacity: number };

const light = {
  dark: false,
  ground: '#FBEFF1',
  blobs: [
    { x: 0.05, y: 0, r: 0.75, color: '#FFD9B5', opacity: 0.9 },
    { x: 1.05, y: 0.14, r: 0.7, color: '#F9BDD2', opacity: 0.8 },
    { x: -0.05, y: 0.72, r: 0.8, color: '#D8CCFB', opacity: 0.8 },
    { x: 1, y: 1, r: 0.7, color: '#FFD8C4', opacity: 0.85 },
  ] as Blob[],
  ink: '#2E1640',
  soft: '#604A70',
  accent: '#A82A62',
  card: 'rgba(255,255,255,0.76)',
  solid: '#FFFFFF',
  line: 'rgba(74,29,79,0.11)',
  fill: 'rgba(74,29,79,0.07)',
  pressed: 'rgba(74,29,79,0.12)',
  bar: 'rgba(255,255,255,0.96)',
  pill: '#3A1D4F',
  onPill: '#FFFFFF',
  shadow: '0px 8px 24px rgba(74,29,79,0.08)',
  highlight: 'rgba(201,58,114,0.10)',
  danger: '#A1263A',
};

const dark: typeof light = {
  dark: true,
  ground: '#130C1A',
  blobs: [
    { x: 0, y: 0, r: 0.8, color: '#43204F', opacity: 0.75 },
    { x: 1.05, y: 0.2, r: 0.7, color: '#4C1A3C', opacity: 0.65 },
    { x: 0, y: 0.8, r: 0.8, color: '#271A55', opacity: 0.65 },
    { x: 1, y: 1, r: 0.6, color: '#3B1D2C', opacity: 0.6 },
  ],
  ink: '#F8F0F8',
  soft: '#C3B1CC',
  accent: '#FFA3C0',
  card: 'rgba(255,255,255,0.075)',
  solid: '#21162C',
  line: 'rgba(255,255,255,0.11)',
  fill: 'rgba(255,255,255,0.09)',
  pressed: 'rgba(255,255,255,0.15)',
  bar: 'rgba(28,18,38,0.98)',
  pill: '#F8F0F8',
  onPill: '#2E1640',
  shadow: '0px 8px 24px rgba(0,0,0,0.28)',
  highlight: 'rgba(255,163,192,0.14)',
  danger: '#FF9EAC',
};

export type Theme = typeof light;

/** The two brand gradients: `brand` for actions, `dawn` for progress and japa. */
export const gradients = {
  brand: ['#C93A72', '#7A3FC4'] as const,
  dawn: ['#FFB46B', '#FF6F91'] as const,
};

export const space = { xs: 4, s: 8, m: 12, l: 16, xl: 20, xxl: 28, xxxl: 40 } as const;
export const radius = { s: 12, m: 18, l: 24, pill: 999 } as const;

export function useTheme(): Theme {
  const system = useColorScheme();
  const { state } = useApp();
  const mode = state.theme === 'system' ? system : state.theme;
  return mode === 'dark' ? dark : light;
}

/** Wide screens get the side navigation and multi-column layouts. */
export function useLayout() {
  const { width, height } = useWindowDimensions();
  const wide = width >= 900;
  const content = wide ? width - SIDE_WIDTH : width;
  return { width, height, wide, tablet: width >= 640, content, gutter: width >= 640 ? 32 : 20 };
}

export const SIDE_WIDTH = 232;
export const MAX_CONTENT = 1120;
export const MAX_READING = 680;
